# Skriver jarvis-mod-2 i slutet av src/ui/styles.css: färger per sida (nedan) + scripts/mod2-static.css.
# Kör: python3 scripts/mod2css.py src/ui/styles.css scripts/mod2-static.css
import sys
p = sys.argv[1]
s = open(p).read()
i = s.index('/* =====================================================================================\n   jarvis-mod-2')
s = s[:i]
TEX = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .09 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")"
# name, dye, dye2, accent, soft, bg, mint ; dark: bg, surface, surface2, line, dye, accent, soft
secs = [
    ('idag', '#24365a', '#2f4572', '#2a4170', '#e1e7f0', '#edf0f4', '#b7cbe8', '#0f141c', '#171e2a', '#1c2533', '#283447', '#22355c', '#a9c0e6', '#1b2a40'),
    ('lager', '#4b5634', '#5a6740', '#4a5a2e', '#e5e9d6', '#f0f1e8', '#d4e2a8', '#13150f', '#1b1e16', '#21251b', '#2e3424', '#45502f', '#c7d89a', '#262d1b'),
    ('salj', '#7d5028', '#8f5f33', '#8a5427', '#f2e3d3', '#f6f0e9', '#f2c99a', '#19130e', '#221a13', '#2a2018', '#3b2d21', '#74491f', '#efbf8c', '#3a2716'),
    ('ekonomi', '#26282d', '#34373e', '#3d4b57', '#e1e5e9', '#eef0f2', '#c4ced8', '#101113', '#18191c', '#1e2023', '#2c2f34', '#2e3137', '#b9c7d6', '#22272e'),
    ('mer', '#6b2c38', '#7d3845', '#7a3341', '#f1dfe2', '#f5eef0', '#f2bcc6', '#181113', '#20171a', '#281c20', '#38272c', '#682a36', '#efaab7', '#38202a'),
]
css = r'''/* =====================================================================================
   jarvis-mod-2 "Selvedge". Varje del av Jarvis är ett eget tyg: Idag = rå indigodenim, Lager = olivgrön
   militärtwill, Sälj = brun duckcanvas, Ekonomi = svart denim, Mer = vinröd manchester. Rubrikerna har
   guldfärgad dubbelsöm, loggan är en läderlapp och ett japanskt ord står lodrätt som på en butiksskylt.
   Bricolage Grotesque. Aktiveras med data-mod="2" på <html>. jarvis-mod-1 ovan är orörd.
   ===================================================================================== */
:root[data-mod='2'] {
  --surface: #fffefc;
  --text: #1f1d1a;
  --muted: #67635b;
  --line: #e1ddd5;
  --line-2: #ebe8e1;
  --on-forest: #fffdf8;
  --on-forest-muted: rgba(255, 253, 248, 0.8);
  --sun: #e2b04a;
  --sun-ink: #2a1d04;
  --pos: #3f7a3a;
  --neg: #b5402e;
  --hi-bg: #f6dfd8;
  --hi: #9c3423;
  --me-bg: #f5ead0;
  --me: #855c10;
  --lo-bg: #e2ecd9;
  --lo: #3f6a33;
  --c1: #2f4b74;
  --c2: #9a5130;
  --c3: #4e6a43;
  --c4: #2a6662;
  --c5: #824358;
  --shadow: none;
  --font-sans: 'Bricolage Grotesque Variable', ui-sans-serif, system-ui, sans-serif;
  --font-serif: 'Bricolage Grotesque Variable', ui-sans-serif, system-ui, sans-serif;
  --font-mono: 'Bricolage Grotesque Variable', ui-sans-serif, system-ui, sans-serif;
  --dock-h: 64px;
  --flap: 22px;
  --cloth: ''' + TEX + ''';
}
'''
for (n, dye, dye2, acc, soft, bg, mint, dbg, dsurf, dsurf2, dline, ddye, dacc, dsoft) in secs:
    sel = ":root[data-mod='2']" + ("" if n == 'idag' else f"[data-section='{n}']")
    css += f"""{sel} {{
  --forest: {dye};
  --forest-2: {dye2};
  --accent: {acc};
  --accent-soft: {soft};
  --bg: {bg};
  --surface-2: color-mix(in srgb, {bg} 60%, #fffefc);
  --mint: {mint};
}}
"""
    dark = f"""  --bg: {dbg};
  --surface: {dsurf};
  --surface-2: {dsurf2};
  --line: {dline};
  --line-2: color-mix(in srgb, {dline} 60%, {dsurf});
  --forest: {ddye};
  --accent: {dacc};
  --accent-soft: {dsoft};
  --text: #eeebe4;
  --muted: #a9a49a;
  --pos: #9fd38e;
  --neg: #ff9b85;
  --hi-bg: #3d1d16;
  --hi: #ffab98;
  --me-bg: #3a2c10;
  --me: #f2c66c;
  --lo-bg: #1e3019;
  --lo: #a7d991;
  color-scheme: dark;
"""
    css += f"""@media (prefers-color-scheme: dark) {{
  {sel}:not([data-theme='light']) {{
{dark}  }}
}}
{sel}[data-theme='dark'] {{
{dark}}}
"""
css += open(sys.argv[2]).read()
open(p, 'w').write(s + css)
