"""Read video DOCX permits once; the website consumes project.json, not DOCX."""
from datetime import datetime, timezone
import json
import hashlib
import shutil
import argparse
import re
from pathlib import Path
import subprocess
import xml.etree.ElementTree as ET
from zipfile import ZipFile

FIELDS = ('标题', '简介', '总结', '希望展示的域名', '分类标签', '年份', '软件', '音频')
CATEGORIES = ('动画视频', '剧情短片', '实验短片')
W = '{http://schemas.openxmlformats.org/wordprocessingml/2006/main}'


def read_permit(path):
    # shortcut: this helper reads labelled DOCX paragraphs; use the harness for Pages or other layouts.
    with ZipFile(path) as archive:
        document = ET.fromstring(archive.read('word/document.xml'))
    values = {}
    current = None
    for paragraph in document.iter(W + 'p'):
        text = ''.join(node.text or '' if node.tag == W + 't' else '\n'
                       for node in paragraph.iter() if node.tag in (W + 't', W + 'br')).strip()
        label = text.rstrip('：:')
        if label in FIELDS:
            if label in values:
                raise ValueError(f'{path}: 重复字段 {label}')
            current = label
            values[label] = []
        elif text and current:
            values[current].append(text)
    result = {label: '\n'.join(values.get(label, [])) for label in FIELDS}
    for label, value in result.items():
        if not value or any(prompt in value for prompt in ('替换该文字', '从下方挑选')):
            raise ValueError(f'{path}: {label} 未填写')
    if result['分类标签'] not in CATEGORIES or not result['年份'].isascii() or not result['年份'].isdigit():
        raise ValueError(f'{path}: 分类或年份无效')
    if not re.fullmatch(r'[a-z0-9]+(?:-[a-z0-9]+)*', result['希望展示的域名']):
        raise ValueError(f'{path}: 希望展示的域名必须是小写英文、数字及单连字符组成的路径段')
    return result


def probe(path):
    data = json.loads(subprocess.check_output([
        'ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries',
        'stream=width,height:format=duration', '-of', 'json', str(path)], stderr=subprocess.PIPE))
    stream = next(iter(data.get('streams', [])), {})
    if not stream.get('width') or not stream.get('height'):
        raise ValueError(f'{path}: 媒体不可读取')
    return data


def import_projects(root, uploads):
    root = Path(root).resolve()
    uploads = Path(uploads).resolve()
    material = root / 'Material' / 'videos'
    if uploads.is_relative_to(root / 'Material') or uploads.is_relative_to(root / 'main' / 'dist'):
        raise ValueError('上传原件须放在 Material 和 dist 之外；Material 只保留 JSON')
    batch_time = datetime.now(timezone.utc).isoformat(timespec='milliseconds').replace('+00:00', 'Z')
    pending = []
    titles = set()
    ids = {json.loads(path.read_text(encoding='utf-8'))['id'] for path in material.glob('*/project.json')}
    for folder in sorted(uploads.iterdir()):
        if not folder.is_dir():
            continue
        if folder.is_symlink():
            raise ValueError(f'{folder}: 项目目录不能是符号链接')
        permits = list(folder.glob('*.docx'))
        if len(permits) != 1 or permits[0].is_symlink():
            raise ValueError(f'{folder}: 需要一份普通 DOCX 许可')
        fields = read_permit(permits[0])
        title = fields['标题']
        if title != folder.name or any(c in title for c in '/\\\x00?#%') or title in ('.', '..') or title in titles or any((root / 'Material' / kind / title).exists() for kind in ('images', 'videos')):
            raise ValueError(f'{folder}: 标题与目录不符或发生重名')
        titles.add(title)
        project_id = fields['希望展示的域名']
        media = root / 'main/dist/assets/generated-videos' / project_id
        if project_id in ids or media.exists() or media.is_symlink():
            raise ValueError(f'{folder}: 希望展示的域名重名或目标已占用：{project_id}')
        ids.add(project_id)
        assets = {}
        files = []
        for role, prefix in (('video', '「本体」'), ('cover', '「封面」'), ('stills', '「导出帧」')):
            matches = sorted(path for path in folder.iterdir() if path.name.startswith(prefix))
            if (role == 'stills' and len(matches) < 3) or (role != 'stills' and len(matches) != 1):
                raise ValueError(f'{folder}: {prefix}数量不符合要求')
            refs = []
            for index, path in enumerate(matches):
                if not path.is_file() or path.is_symlink():
                    raise ValueError(f'{path}: 素材必须是普通文件')
                extensions = ('.mp4', '.webm') if role == 'video' else ('.jpg', '.jpeg', '.png', '.webp', '.avif')
                if path.suffix.lower() not in extensions:
                    raise ValueError(f'{path}: 素材格式与用途不符')
                info = probe(path)
                if role == 'video' and float(info.get('format', {}).get('duration', 0)) <= 0:
                    raise ValueError(f'{path}: 视频时长无效')
                name = (f'still-{index + 1}' if role == 'stills' else role) + path.suffix.lower()
                files.append((path, media / name))
                refs.append(f'/assets/generated-videos/{project_id}/{name}')
            assets[role] = refs if role == 'stills' else refs[0]
        expected = {permits[0], *(source for source, _ in files)}
        if any(path not in expected and path.name != '.DS_Store' for path in folder.iterdir()):
            raise ValueError(f'{folder}: 存在未映射文件，停止入库')
        pending.append((material / title, media, files, {
            'type': 'video', 'id': project_id, 'uploadedAt': batch_time,
            'title': title, 'description': fields['简介'], 'summary': fields['总结'], 'category': fields['分类标签'],
            'year': int(fields['年份']), 'software': fields['软件'], 'audio': fields['音频'], 'assets': assets,
        }))
    # Validate the whole batch before creating targets; uploads remain untouched.
    for folder, media, files, data in pending:
        media.parent.mkdir(parents=True, exist_ok=True)
        if media.parent.resolve() != media.parent:
            raise ValueError(f'{media}: 素材目录不能经过符号链接')
        media.mkdir()
        for source, target in files:
            with source.open('rb') as src, target.open('xb') as dst:
                shutil.copyfileobj(src, dst)
            with source.open('rb') as src, target.open('rb') as dst:
                if hashlib.file_digest(src, 'sha256').digest() != hashlib.file_digest(dst, 'sha256').digest():
                    raise ValueError(f'{target}: 复制内容校验失败，不写 JSON')
            probe(target)
    for folder, media, files, data in pending:
        folder.mkdir(parents=True, exist_ok=False)
        with (folder / 'project.json').open('x', encoding='utf-8') as output:
            output.write(json.dumps(data, ensure_ascii=False, indent=2) + '\n')
    return [str(folder / 'project.json') for folder, *_ in pending]


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description='从外部上传目录读取 DOCX，素材写入 dist，Material 只写 JSON')
    parser.add_argument('uploads', type=Path, help='包含各项目目录的上传根目录（不可位于 Material 或 dist）')
    args = parser.parse_args()
    for path in import_projects(Path(__file__).resolve().parents[2], args.uploads):
        print(path)
