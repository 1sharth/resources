"""Refresh whole-collection inventories; script presence is not proof of completion."""
from html.parser import HTMLParser
from pathlib import Path

class Scan(HTMLParser):
    def __init__(self):
        super().__init__()
        self.visuals = []
        self.scripts = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag in ('svg', 'img', 'canvas'):
            self.visuals.append((tag, attrs.get('aria-label') or attrs.get('alt') or attrs.get('src') or 'Unlabelled visual'))
        src = attrs.get('src', '')
        if tag == 'script' and ('viz-' in src or 'explorers' in src):
            self.scripts.append(src)

root = Path(__file__).resolve().parents[1]
review = ['# Diagram inventory', '', 'Element-level inventory only. Prose, code-block and CSS diagrams require separate inspection. See INTERACTIVE_HANDOFF.md for verified progress.', '']
coverage = ['# Whole-book coverage tracker', '', 'Script presence means partial coverage only. It does not prove that every diagram has been made interactive or visually verified.', '', '| Page | Embedded visuals | Interactive scripts | Review status |', '|---|---:|---|---|---|']
for path in sorted([*root.joinpath('mathematics').rglob('*.html'), *root.joinpath('problem_solving').rglob('*.html')]):
    scan = Scan()
    scan.feed(path.read_text())
    name = path.relative_to(root)
    scripts = ', '.join(scan.scripts) or 'none'
    review += [f'## {name}', '', f'Interactive scripts: {scripts}', '']
    review += [f'- {i}. {tag}: {label}' for i, (tag, label) in enumerate(scan.visuals, 1)] or ['- No SVG/canvas/image elements. Inspect prose and code diagrams separately.']
    review += ['']
    status = 'Partial; audit every figure' if scan.scripts else 'Pending'
    coverage.append(f'| {name} | {len(scan.visuals)} | {scripts} | {status} |')
root.joinpath('DIAGRAM_REVIEW.md').write_text('\n'.join(review) + '\n')
root.joinpath('TOPIC_COVERAGE.md').write_text('\n'.join(coverage) + '\n')
