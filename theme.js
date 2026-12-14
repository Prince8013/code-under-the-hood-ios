/* الكود تحت الكبوت · نسخة الموبايل — سمات التطبيق.
   الألوان مأخوذة من سمات مشروع الأندرويد نفسه (Aurora, Cobalto, Faro, Carbono, Premium Cards, Clásico)
   ومن هوية 2.40.5 في DESIGN_DIRECTION.md: ليل الكابينة #071018، أزرق لوحة العدادات #13283A،
   نحاسي التوقيع #E8B86A، تركواز الإشارة #6FE0D1، نص #F7F1E7، نص مساعد #B8C8D6. */
window.THEMES = {
  cabin: {
    name: 'ليل الكابينة', tag: 'هوية 2.40.5', radius: 26,
    dark: {
      bg: '#071018', bg2: '#04080D', panel: 'rgba(19,40,58,.62)', panel2: 'rgba(10,20,29,.78)',
      line: 'rgba(247,241,231,.10)', text: '#F7F1E7', muted: '#B8C8D6',
      accent: '#E8B86A', accent2: '#6FE0D1',
      glow1: 'rgba(232,184,106,.16)', glow2: 'rgba(111,224,209,.10)',
      ok: '#3DDC84', warn: '#F5B800', bad: '#FF453A',
      shadow: '0 22px 46px -26px rgba(0,0,0,.95)'
    },
    light: {
      bg: '#F5EFE4', bg2: '#EDE4D3', panel: 'rgba(255,255,255,.86)', panel2: 'rgba(255,255,255,.95)',
      line: 'rgba(16,32,44,.12)', text: '#10202C', muted: '#5B6C79',
      accent: '#A9711F', accent2: '#12857A',
      glow1: 'rgba(232,184,106,.34)', glow2: 'rgba(111,224,209,.22)',
      ok: '#1E9E5A', warn: '#B07500', bad: '#D42A20',
      shadow: '0 18px 38px -26px rgba(40,30,10,.45)'
    }
  },
  carbono: {
    name: 'كاربونو', tag: 'فحمي وفضي', radius: 22,
    dark: {
      bg: '#121316', bg2: '#0B0C0E', panel: 'rgba(28,29,33,.92)', panel2: 'rgba(18,19,22,.95)',
      line: 'rgba(255,255,255,.13)', text: '#F2F3F5', muted: '#9AA0AA',
      accent: '#E8EAED', accent2: '#3DDC84',
      glow1: 'rgba(255,255,255,.07)', glow2: 'rgba(61,220,132,.07)',
      ok: '#3DDC84', warn: '#FFD60A', bad: '#FF453A',
      shadow: '0 20px 44px -26px rgba(0,0,0,.95)'
    },
    light: {
      bg: '#E6E7EA', bg2: '#DADCE1', panel: 'rgba(255,255,255,.94)', panel2: '#FFFFFF',
      line: 'rgba(20,22,26,.12)', text: '#14161A', muted: '#6A7078',
      accent: '#2A2D33', accent2: '#0E9F55',
      glow1: 'rgba(255,255,255,.9)', glow2: 'rgba(14,159,85,.10)',
      ok: '#0E9F55', warn: '#A97A00', bad: '#D42A20',
      shadow: '0 18px 38px -28px rgba(20,22,26,.5)'
    }
  },
  cobalto: {
    name: 'كوبالتو', tag: 'أزرق ليل', radius: 26,
    dark: {
      bg: '#060B18', bg2: '#03060F', panel: 'rgba(61,123,255,.10)', panel2: 'rgba(6,11,24,.85)',
      line: 'rgba(143,211,255,.20)', text: '#EAF0FF', muted: '#8494B5',
      accent: '#3D7BFF', accent2: '#8FD3FF',
      glow1: 'rgba(61,123,255,.26)', glow2: 'rgba(143,211,255,.14)',
      ok: '#3DDC84', warn: '#F5B800', bad: '#FF453A',
      shadow: '0 22px 46px -26px rgba(0,0,0,.95)'
    },
    light: {
      bg: '#E6ECF6', bg2: '#D8E2F2', panel: 'rgba(255,255,255,.92)', panel2: '#FFFFFF',
      line: 'rgba(22,32,58,.12)', text: '#16203A', muted: '#6E7A93',
      accent: '#2A5BD7', accent2: '#1C7FB8',
      glow1: 'rgba(42,91,215,.16)', glow2: 'rgba(28,127,184,.12)',
      ok: '#14874B', warn: '#9A6B00', bad: '#C82A20',
      shadow: '0 18px 38px -28px rgba(22,32,58,.45)'
    }
  },
  aurora: {
    name: 'أورورا', tag: 'بنفسجي متدرّج', radius: 26,
    dark: {
      bg: '#110E17', bg2: '#0A0810', panel: 'rgba(255,255,255,.10)', panel2: 'rgba(17,14,23,.82)',
      line: 'rgba(255,255,255,.16)', text: '#F2F3F5', muted: '#9A93A8',
      accent: '#7C5CFF', accent2: '#FF6A3D',
      glow1: 'rgba(124,92,255,.30)', glow2: 'rgba(255,106,61,.16)',
      ok: '#2DBE6C', warn: '#F5B800', bad: '#FF453A',
      shadow: '0 22px 46px -26px rgba(0,0,0,.95)'
    },
    light: {
      bg: '#E6DFEE', bg2: '#DAD1E6', panel: 'rgba(255,255,255,.80)', panel2: '#FFFFFF',
      line: 'rgba(27,23,34,.12)', text: '#1B1722', muted: '#7A7389',
      accent: '#5B3BE0', accent2: '#E0431F',
      glow1: 'rgba(124,92,255,.22)', glow2: 'rgba(255,106,61,.14)',
      ok: '#1E9E5A', warn: '#9A6B00', bad: '#C82A20',
      shadow: '0 18px 38px -28px rgba(27,23,34,.45)'
    }
  },
  faro: {
    name: 'فارو', tag: 'نحاسي وكشّاف', radius: 20,
    dark: {
      bg: '#0B0C0F', bg2: '#07080A', panel: 'rgba(26,28,33,.78)', panel2: 'rgba(11,12,15,.88)',
      line: 'rgba(255,255,255,.10)', text: '#FFF4E0', muted: '#A9A29A',
      accent: '#E7B08A', accent2: '#C9C4FF',
      glow1: 'rgba(231,176,138,.20)', glow2: 'rgba(201,196,255,.10)',
      ok: '#2DBE6C', warn: '#FF9F0A', bad: '#FF453A',
      shadow: '0 20px 44px -26px rgba(0,0,0,.95)'
    },
    light: {
      bg: '#ECEEF1', bg2: '#E0E3E8', panel: 'rgba(255,255,255,.92)', panel2: '#FFFFFF',
      line: 'rgba(20,22,26,.12)', text: '#14161A', muted: '#6E7378',
      accent: '#B5652E', accent2: '#5B52C9',
      glow1: 'rgba(231,176,138,.30)', glow2: 'rgba(201,196,255,.20)',
      ok: '#14874B', warn: '#9A6B00', bad: '#C82A20',
      shadow: '0 18px 38px -28px rgba(20,22,26,.45)'
    }
  },
  cards: {
    name: 'بريميوم كاردز', tag: 'رمادي هادي', radius: 18,
    dark: {
      bg: '#0D0E10', bg2: '#08090A', panel: '#1A1B1E', panel2: '#141518',
      line: 'rgba(255,255,255,.07)', text: '#F2F3F5', muted: '#7E838C',
      accent: '#E9EAEC', accent2: '#FF9F0A',
      glow1: 'rgba(255,255,255,.05)', glow2: 'rgba(255,159,10,.08)',
      ok: '#2DBE6C', warn: '#FF9F0A', bad: '#FF453A',
      shadow: '0 18px 40px -26px rgba(0,0,0,.95)'
    },
    light: {
      bg: '#E8EAED', bg2: '#DCDFE3', panel: '#FFFFFF', panel2: '#F8F9FA',
      line: 'rgba(21,23,27,.10)', text: '#15171B', muted: '#7A7F88',
      accent: '#1E2024', accent2: '#C77A00',
      glow1: 'rgba(255,255,255,.9)', glow2: 'rgba(199,122,0,.10)',
      ok: '#14874B', warn: '#9A6B00', bad: '#C82A20',
      shadow: '0 18px 38px -28px rgba(21,23,27,.45)'
    }
  },
  clasico: {
    name: 'كلاسيك', tag: 'أحمر الكود', radius: 22,
    dark: {
      bg: '#0A0B0E', bg2: '#06070A', panel: '#14171D', panel2: '#101217',
      line: 'rgba(255,255,255,.08)', text: '#F2F3F5', muted: '#9AA0AA',
      accent: '#FE3211', accent2: '#FF6A3D',
      glow1: 'rgba(254,50,17,.18)', glow2: 'rgba(255,106,61,.10)',
      ok: '#3DDC84', warn: '#F5B800', bad: '#FF453A',
      shadow: '0 20px 44px -26px rgba(0,0,0,.95)'
    },
    light: {
      bg: '#F4F5F7', bg2: '#E9EBEF', panel: '#FFFFFF', panel2: '#FFFFFF',
      line: 'rgba(20,22,26,.10)', text: '#14161A', muted: '#6E7378',
      accent: '#E02808', accent2: '#FF6A3D',
      glow1: 'rgba(224,40,8,.12)', glow2: 'rgba(255,106,61,.10)',
      ok: '#14874B', warn: '#9A6B00', bad: '#C82A20',
      shadow: '0 18px 38px -28px rgba(20,22,26,.45)'
    }
  }
};

(function () {
  var KEY = 'cuth-ios:v1';
  function read() {
    try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { return {}; }
  }
  function resolveMode(mode) {
    if (mode === 'light') return 'light';
    if (mode === 'dark') return 'dark';
    return (window.matchMedia && matchMedia('(prefers-color-scheme: light)').matches) ? 'light' : 'dark';
  }
  function apply(themeId, mode) {
    var st = read();
    var t = THEMES[themeId] || THEMES.cabin;
    var real = resolveMode(mode || st.mode || 'dark');
    var c = t[real] || t.dark;
    var r = document.documentElement;
    r.setAttribute('data-theme', themeId in THEMES ? themeId : 'cabin');
    r.setAttribute('data-mode', real);
    for (var k in c) r.style.setProperty('--' + k, c[k]);
    r.style.setProperty('--radius', t.radius + 'px');
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute('content', c.bg);
  }
  window.applyTheme = apply;
  var s = read();
  apply(s.theme || 'cabin', s.mode || 'dark');
  if (window.matchMedia) {
    var mq = matchMedia('(prefers-color-scheme: light)');
    var onChange = function () { var st = read(); if ((st.mode || 'dark') === 'auto') apply(st.theme || 'cabin', 'auto'); };
    if (mq.addEventListener) mq.addEventListener('change', onChange); else if (mq.addListener) mq.addListener(onChange);
  }
})();
