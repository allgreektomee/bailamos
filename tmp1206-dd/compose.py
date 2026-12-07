from PIL import Image, ImageDraw, ImageFont

src = '/workspace/work/bailamos/tmp1206-dd'
out = '/workspace/downloads/class-detail-ongoing-btn-v2.png'

def load(name):
    return Image.open(f'{src}/{name}').convert('RGB')

def scaled(img, max_w):
    if img.width <= max_w:
        return img
    h = round(img.height * max_w / img.width)
    return img.resize((max_w, h), Image.LANCZOS)

font_b = ImageFont.truetype('/workspace/fonts/NanumGothicB.ttf', 30)
font_s = ImageFont.truetype('/workspace/fonts/NanumGothicR.ttf', 22)

desk = scaled(load('live-intermediate-1440-ko.png'), 1200)
mob = load('live-intermediate-390-ko.png')          # 2x → 780px wide
mob = mob.resize((round(mob.width * 1.2), round(mob.height * 1.2)), Image.LANCZOS)  # 390 기준 약 940px
mob = scaled(mob, 940)
upper = load('live-upper-390-ko.png')
upper = upper.resize((round(upper.width * 1.2), round(upper.height * 1.2)), Image.LANCZOS)
upper = scaled(upper, 940)

pad = 34
label_h = 46
widths = [desk.width, mob.width + pad + upper.width]
W = max(widths) + pad * 2
H = pad + label_h + desk.height + pad + label_h + max(mob.height, upper.height) + pad
canvas = Image.new('RGB', (W, H), 'white')
d = ImageDraw.Draw(canvas)

y = pad
d.text((pad, y), '데스크톱 1440px · 중급 수업 상세', font=font_b, fill='#2b2440')
y += label_h
canvas.paste(desk, (pad, y))
y += desk.height + pad
d.text((pad, y), '모바일 390px · 중급', font=font_b, fill='#2b2440')
d.text((pad + mob.width + pad, y), '모바일 390px · 중상급(미리보기 데이터 없음)', font=font_b, fill='#2b2440')
y += label_h
canvas.paste(mob, (pad, y))
canvas.paste(upper, (pad + mob.width + pad, y))
canvas.save(out)
print(out, canvas.size)
