"""서울길 홈페이지의 국문, 영문, 출처 페이지와 스타일시트를 생성합니다."""
from pathlib import Path
import json
import re
from markupsafe import Markup, escape
from jinja2 import Environment, FileSystemLoader, StrictUndefined

ROOT = Path(__file__).resolve().parent
SITE = ROOT / 'site'
def write_site(name, text):
    # 운영본과 동일한 줄바꿈을 유지해 Windows와 Linux에서 같은 결과를 만듭니다.
    with (SITE / name).open('w', encoding='utf-8', newline='\r\n') as out:
        out.write(text)


env = Environment(loader=FileSystemLoader(ROOT / 'src'), undefined=StrictUndefined,
                  autoescape=True, trim_blocks=True, lstrip_blocks=True)


def words(text):
    """문장을 낱말 단위 <span class="w"> 로 나눈다. *별표* 사이는 강조(.a)."""
    out, accent = [], False
    for part in re.split(r'(\*)', str(text)):
        if part == '*':
            accent = not accent
            continue
        for w in part.split():
            cls = 'w a' if accent else 'w'
            out.append(f'<span class="{cls}">{escape(w)}</span>')
    return Markup(' '.join(out))


env.filters['words'] = words

# 스타일은 src/css 에 나눠 두고 이름 순서대로 이어 붙인다
write_site('styles.css', '\n'.join(f.read_text(encoding='utf-8') for f in sorted((ROOT / 'src' / 'css').glob('*.css'))))
cuts = json.loads((SITE / 'assets' / 'cuts.json').read_text(encoding='utf-8'))

for lang, name in (('ko', 'index'), ('en', 'en')):
    def t(ko, en, _lang=lang):
        return Markup(ko if _lang == 'ko' else en)
    html = env.get_template('page.html').render(
        t=t, lang=lang, bars=cuts['bars'],
        cuts={'duration': cuts['duration'], 'cuts': cuts['cuts']})
    write_site(f'{name}.html', html)
    print(name, len(html) // 1024, 'KB')

# 출처 — 첫 화면 영상과 사진에 쓴 재료(Pexels 무료 상업 사용 허락)
CREDITS = [
    ('7855642', '남산타워와 해', 'N Seoul Tower at sunrise'), ('38259257', '롯데월드타워', 'Lotte World Tower at dusk'),
    ('11475988', '광화문 야경', 'Gwanghwamun at night'), ('31964942', '서울 노을', 'Seoul skyline at sunset'),
    ('7693471', '자료를 보는 팀', 'Team reviewing documents'), ('30261529', '컨테이너 부두', 'Container terminal from above'),
    ('8814712', '서명', 'Signing a document'), ('34749817', '공항 무빙워크', 'Airport walkway'),
    ('37723628', '활주로의 비행기', 'Aircraft on the runway'), ('30523147', '컨테이너선', 'Container ship at port'),
    ('3864105', '크레인과 배', 'Cranes and cargo ship'), ('31693760', '밤의 전시장', 'Exhibition hall at night'),
    ('41312209', '패널 토론', 'Panel discussion'), ('20320583', '무대 조명', 'Under stage lights'),
    ('36408723', '객석', 'Audience'), ('35451425', '청중 앞의 연설', 'Speaker and audience'),
    ('8069056', '악수', 'Handshake'), ('6450803', '자동화 공장', 'Automated production'),
    ('40834925', '교차로의 빛', 'Intersection at night'), ('38035115', '한강 다리의 빛', 'Han River bridges at night'),
    ('8716783', '행사장 휴식 시간', 'Break at a business event'),
    # 첫 화면 아래 구역의 반복 영상 (footage/loops.py)
    ('37522115', '해 질 녘 한강 다리', 'Han River bridge at sunset'), ('35213849', '전시장 부스와 붉은 조명등', 'Trade show booths'),
    ('7552433', '도표를 두고 하는 회의', 'Meeting over charts'), ('6952021', '상담 탁자의 서명', 'Signing at a meeting table'),
    ('7655494', '시안을 보는 디자이너들', 'Designers reviewing a draft'), ('8519363', '나무 탁자의 회의', 'Team at a wooden table'),
    ('35213845', '전시장 통로의 관람객', 'Visitors at a trade show'), ('12991839', '가득 찬 강당', 'Full auditorium'),
]
rows = ''.join(f'<li><a href="https://www.pexels.com/video/{i}/" rel="noopener" target="_blank"><span>{ko}</span><span>{en}</span></a></li>' for i, ko, en in CREDITS)
credits = f'''<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>서울길 | 영상·사진 출처 · Credits</title><link rel="stylesheet" href="assets/fonts/pretendard.css"><link rel="stylesheet" href="styles.css"><link rel="icon" type="image/svg+xml" href="assets/mark.svg"></head>
<body class="credits"><main class="wrap">
<a class="ulink" href="index.html">← SEOULGIL</a>
<h1>영상·사진 출처 <span class="en">Credits</span></h1>
<p>첫 화면 영상과 사진은 Pexels의 영상을 잘라 붙여 만들었습니다(Pexels 사용 허락: 상업적 사용 가능, 출처 표기 의무 없음). 영상 속 사람과 행사, 기업은 서울길의 직원이나 수행 실적이 아닙니다.</p>
<p>The film and photographs are edited from Pexels footage (Pexels License). People, events and companies shown are not our staff, clients or past projects.</p>
<ol>{rows}<li><a href="https://mixkit.co/free-stock-video/editing-a-video-on-an-audiovisual-workstation-41276/" rel="noopener" target="_blank"><span>편집실 (Mixkit, 화질 보정)</span><span>Video workstation (Mixkit)</span></a></li></ol>
<p>글꼴 Fonts · Pretendard, Instrument Serif — SIL Open Font License 1.1</p>
</main></body></html>'''
write_site('credits.html', credits)
(SITE / 'assets' / 'mark.svg').write_text(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#111214"/>'
    '<path d="M10 42c10 0 13-20 22-20s12 20 22 20" fill="none" stroke="#f3f0ea" stroke-width="4.5" stroke-linecap="round"/>'
    '<circle cx="54" cy="42" r="5" fill="#d8432a"/></svg>', encoding='utf-8')
print('credits · mark 끝')
