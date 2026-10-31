from pathlib import Path
import json
import runpy
import shutil
import tempfile
import unittest
import xml.etree.ElementTree as ET
from zipfile import ZipFile
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[2]
IMPORT = runpy.run_path(str(ROOT / 'main/scripts/import-video-projects.py'))['import_projects']
SOURCE = ROOT / 'main/tests/fixtures/video'
W = '{http://schemas.openxmlformats.org/wordprocessingml/2006/main}'


class VideoImportTest(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory(prefix='shalr-import-test-')
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)

    def project(self, title, slug=None):
        folder = self.root / 'uploads' / title
        folder.mkdir(parents=True)
        for path in SOURCE.iterdir():
            if path.suffix != '.json':
                shutil.copy2(path, folder / path.name)
        permit = folder / '视频上传许可.docx'
        with ZipFile(permit) as z:
            parts = {name: z.read(name) for name in z.namelist()}
        document = ET.fromstring(parts['word/document.xml'])
        for text in document.iter(W + 't'):
            if text.text == '视频测试夹具':
                text.text = title
        removing_creator = False
        for parent in document.iter():
            for paragraph in list(parent):
                if paragraph.tag != W + 'p':
                    continue
                label = ''.join(node.text or '' for node in paragraph.iter(W + 't')).strip().rstrip('：:')
                if label == '制作':
                    removing_creator = True
                elif label == '软件':
                    removing_creator = False
                if removing_creator:
                    parent.remove(paragraph)
        for value in ('希望展示的域名', slug if slug is not None else title.lower(), '总结', '这是独立的项目总结。'):
            paragraph = ET.SubElement(document.find(W + 'body'), W + 'p')
            ET.SubElement(ET.SubElement(paragraph, W + 'r'), W + 't').text = value
        parts['word/document.xml'] = ET.tostring(document)
        with ZipFile(permit, 'w') as z:
            for name, data in parts.items():
                z.writestr(name, data)
        return folder

    def test_valid_batch_and_idempotence(self):
        a, b = self.project('Alpha'), self.project('Bravo')
        self.assertEqual(len(IMPORT(self.root, self.root / 'uploads')), 2)
        a_json = self.root / 'Material/videos/Alpha/project.json'
        b_json = self.root / 'Material/videos/Bravo/project.json'
        first = json.loads(a_json.read_text())
        second = json.loads(b_json.read_text())
        self.assertEqual(first['uploadedAt'], second['uploadedAt'])
        self.assertEqual(first['title'], 'Alpha')
        self.assertEqual(first['id'], 'alpha')
        self.assertEqual(first['summary'], '这是独立的项目总结。')
        self.assertNotIn('creator', first)
        self.assertEqual(first['description'], '用于生成器与许可导入测试的独立夹具。')
        before = a_json.read_bytes()
        with self.assertRaisesRegex(ValueError, '重名'):
            IMPORT(self.root, self.root / 'uploads')
        self.assertEqual(a_json.read_bytes(), before)
        self.assertEqual([p.name for p in a_json.parent.iterdir()], ['project.json'])
        self.assertEqual(first['assets']['video'], '/assets/generated-videos/alpha/video.mp4')
        for ref in [first['assets']['video'], first['assets']['cover'], *first['assets']['stills']]:
            self.assertTrue((self.root / 'main/dist' / ref.lstrip('/')).is_file())
        self.assertTrue((a / '视频上传许可.docx').is_file())

    def test_copy_verification_failure_keeps_uploads_and_writes_no_json(self):
        source = self.project('Alpha')
        with patch('shutil.copyfileobj', side_effect=lambda src, dst: dst.write(b'broken')):
            with self.assertRaisesRegex(ValueError, '复制内容校验失败'):
                IMPORT(self.root, self.root / 'uploads')
        self.assertFalse((self.root / 'Material/videos/Alpha/project.json').exists())
        self.assertTrue(next(source.glob('「本体」*')).is_file())

    def test_summary_is_required_before_writing_json(self):
        folder = self.project('Alpha')
        permit = folder / '视频上传许可.docx'
        with ZipFile(permit) as archive:
            parts = {name: archive.read(name) for name in archive.namelist()}
        document = ET.fromstring(parts['word/document.xml'])
        for text in document.iter(W + 't'):
            if text.text == '这是独立的项目总结。':
                text.text = '使用总结替换该文字'
        parts['word/document.xml'] = ET.tostring(document)
        with ZipFile(permit, 'w') as archive:
            for name, data in parts.items():
                archive.writestr(name, data)
        with self.assertRaisesRegex(ValueError, '总结'):
            IMPORT(self.root, self.root / 'uploads')
        self.assertFalse((self.root / 'Material/videos/Alpha/project.json').exists())

    def test_permit_slug_is_independent_of_title(self):
        folder = self.project('中文作品', 'custom-video')
        IMPORT(self.root, self.root / 'uploads')
        data = json.loads((self.root / 'Material/videos/中文作品/project.json').read_text())
        self.assertEqual(data['id'], 'custom-video')
        self.assertEqual(data['title'], '中文作品')

    def test_missing_or_invalid_slug_writes_no_partial_batch(self):
        a = self.project('Alpha')
        b = self.project('Bravo')
        permit = b / '视频上传许可.docx'
        valid = permit.read_bytes()
        for slug in ('', '中文', 'Upper', 'two words', '../escape', 'a/b', 'a%20b', 'https://example.com', '-start', 'end-', 'two--dashes'):
            with self.subTest(slug=slug):
                permit.write_bytes(valid)
                with ZipFile(permit) as archive:
                    parts = {name: archive.read(name) for name in archive.namelist()}
                document = ET.fromstring(parts['word/document.xml'])
                for text in document.iter(W + 't'):
                    if text.text == 'bravo':
                        text.text = slug
                parts['word/document.xml'] = ET.tostring(document)
                with ZipFile(permit, 'w') as archive:
                    for name, data in parts.items():
                        archive.writestr(name, data)
                with self.assertRaisesRegex(ValueError, '希望展示的域名'):
                    IMPORT(self.root, self.root / 'uploads')
                self.assertFalse((self.root / 'Material/videos/Alpha/project.json').exists())
                self.assertFalse((self.root / 'Material/videos/Bravo/project.json').exists())

    def test_duplicate_slug_in_batch_or_existing_project(self):
        a = self.project('Alpha', 'same-path')
        b = self.project('Bravo', 'same-path')
        with self.assertRaisesRegex(ValueError, '域名重名'):
            IMPORT(self.root, self.root / 'uploads')
        self.assertFalse((self.root / 'Material/videos/Alpha/project.json').exists())
        self.assertFalse((self.root / 'Material/videos/Bravo/project.json').exists())
        existing = self.root / 'Material/videos/Existing'
        existing.mkdir(parents=True)
        (existing / 'project.json').write_text(json.dumps({'id': 'same-path'}))
        with self.assertRaisesRegex(ValueError, '域名重名'):
            IMPORT(self.root, self.root / 'uploads')
        self.assertFalse((self.root / 'Material/videos/Bravo/project.json').exists())

    def test_missing_frames_writes_no_partial_batch(self):
        a, b = self.project('Alpha'), self.project('Bravo')
        next(b.glob('「导出帧」*')).unlink()
        with self.assertRaises(ValueError):
            IMPORT(self.root, self.root / 'uploads')
        self.assertFalse((self.root / 'Material/videos/Alpha/project.json').exists())
        self.assertFalse((self.root / 'Material/videos/Bravo/project.json').exists())

    def test_cross_type_duplicate(self):
        a = self.project('Alpha')
        (self.root / 'Material/images/Alpha').mkdir(parents=True)
        with self.assertRaises(ValueError):
            IMPORT(self.root, self.root / 'uploads')
        self.assertFalse((self.root / 'Material/videos/Alpha/project.json').exists())

    def test_unfilled_permit(self):
        self.project('使用标题替换该文字')
        with self.assertRaises(ValueError):
            IMPORT(self.root, self.root / 'uploads')


if __name__ == '__main__':
    unittest.main()
