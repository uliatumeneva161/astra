// Email renderers for TheDailyHoroscope4U: the monthly newsletter and the short click emails.
// Table layout, inline styles, no images, no scripts. ESP merge tags stay as {{...}} and are filled by the ESP at send time.

const F = 'font-family:Arial, Helvetica, sans-serif;';
const SIGN_ROWS = [
  ['aries', 'Aries', '&#9800;'], ['taurus', 'Taurus', '&#9801;'], ['gemini', 'Gemini', '&#9802;'], ['cancer', 'Cancer', '&#9803;'],
  ['leo', 'Leo', '&#9804;'], ['virgo', 'Virgo', '&#9805;'], ['libra', 'Libra', '&#9806;'], ['scorpio', 'Scorpio', '&#9807;'],
  ['sagittarius', 'Sagittarius', '&#9808;'], ['capricorn', 'Capricorn', '&#9809;'], ['aquarius', 'Aquarius', '&#9810;'], ['pisces', 'Pisces', '&#9811;'],
];

export const esc = value => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function campaignLink(config, month, go, content) {
  const query = new URLSearchParams({ go, ...config.email.utm, utm_campaign: month.campaign, utm_content: content });
  if (config.email.mirrorTrigger) query.set('utm_mirror', 'reflect');
  return config.site.origin + '/?' + query.toString();
}

const head = (title, preheader) => `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <meta name="format-detection" content="telephone=no, date=no, address=no, email=no, url=no">
  <title>${esc(title)}</title>
  <!--[if mso]>
  <noscript>
    <xml>
      <o:OfficeDocumentSettings>
        <o:PixelsPerInch>96</o:PixelsPerInch>
      </o:OfficeDocumentSettings>
    </xml>
  </noscript>
  <![endif]-->
  <style>
    body, table, td, a { -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; }
    table, td { mso-table-lspace: 0pt; mso-table-rspace: 0pt; }
    img { -ms-interpolation-mode: bicubic; border: 0; height: auto; line-height: 100%; outline: none; text-decoration: none; }
    table { border-collapse: collapse !important; }
    body { height: 100% !important; margin: 0 !important; padding: 0 !important; width: 100% !important; }
    a[x-apple-data-detectors] { color: inherit !important; text-decoration: none !important; font-size: inherit !important; font-family: inherit !important; font-weight: inherit !important; line-height: inherit !important; }
    @media screen and (max-width: 600px) {
      .email-container { width: 100% !important; }
      .px-24 { padding-left: 20px !important; padding-right: 20px !important; }
      .card-pad { padding-left: 22px !important; padding-right: 22px !important; }
      .stack-col { display: block !important; width: 100% !important; max-width: 100% !important; box-sizing: border-box !important; }
      .stack-pad { padding: 0 0 12px 0 !important; }
      .h1 { font-size: 32px !important; line-height: 38px !important; }
      .h2 { font-size: 22px !important; line-height: 28px !important; }
      .btn a { display: block !important; }
    }
  </style>
</head>
<body style="margin:0; padding:0; background-color:#FFF8EE;">

  <!-- Preheader (hidden) -->
  <div style="display:none; font-size:1px; color:#FFF8EE; line-height:1px; max-height:0; max-width:0; opacity:0; overflow:hidden; mso-hide:all; ${F}">
    ${esc(preheader)}
    ${'&nbsp;&zwnj;'.repeat(18)}
  </div>

  <center style="width:100%; background-color:#FFF8EE;">
  <!--[if mso | IE]>
  <table role="presentation" align="center" border="0" cellpadding="0" cellspacing="0" width="600"><tr><td>
  <![endif]-->

  <table role="presentation" align="center" border="0" cellpadding="0" cellspacing="0" width="600" class="email-container" style="margin:0 auto; max-width:600px; width:100%;">

    <!-- View in browser -->
    <tr>
      <td class="px-24" style="padding:14px 24px 0 24px; ${F}">
        <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%">
          <tr>
            <td align="center" style="${F} font-size:12px; line-height:18px; color:#4A244E;">
              Trouble viewing this email? <a href="{{view_in_browser_url}}" target="_blank" style="color:#4A244E; font-weight:bold; text-decoration:underline;">View in browser</a>
            </td>
          </tr>
        </table>
      </td>
    </tr>

    <!-- Masthead -->
    <tr>
      <td class="px-24" style="padding:14px 24px 14px 24px; ${F}">
        <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%">
          <tr>
            <td align="center" style="${F} font-size:13px; font-weight:bold; letter-spacing:2px; color:#4A244E; text-transform:uppercase;">
              &#9728; TheDailyHoroscope4U &#9789;
            </td>
          </tr>
          <tr>
            <td align="center" style="padding-top:6px; ${F} font-size:13px; line-height:18px; color:#222222;">
              Your daily cosmic check-in for mood, love, timing, and small decisions.
            </td>
          </tr>
        </table>
      </td>
    </tr>
`;

const spacer = `
    <tr><td style="height:18px; line-height:18px; font-size:0;">&nbsp;</td></tr>
`;

const section = (name, bg, pad, inner, align = '') => `
    <!-- ${name} -->
    <tr>
      <td class="px-24" style="padding:0 24px;">
        <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color:${bg}; border-radius:20px;">
          <tr>
            <td class="card-pad"${align ? ` align="${align}"` : ''} style="padding:${pad}; ${F}">
${inner}
            </td>
          </tr>
        </table>
      </td>
    </tr>
`;

const label = (text, color) => `              <p style="margin:0 0 8px 0; font-size:12px; font-weight:bold; letter-spacing:2px; color:${color}; text-transform:uppercase;">${text}</p>`;
const h2 = (text, color, size = 26) => `              <h2 class="h2" style="margin:0 0 14px 0; ${F} font-size:${size}px; line-height:${size + 6}px; color:${color}; font-weight:bold;">${text}</h2>`;
const paras = (list, color, size = 16) => list.map((text, i) => `              <p style="margin:0${i === list.length - 1 ? '' : ' 0 14px 0'}; font-size:${size}px; line-height:${size + 10}px; color:${color};">${esc(text)}</p>`).join('\n');

function replyBox(html, style = 'cream', border = '#F7B84B') {
  const look = {
    cream: `background-color:#FFF8EE; border:2px solid ${border};`,
    navy: 'background-color:#10162F;',
    plum: 'background-color:#4A244E;',
    white: 'background-color:#FFFFFF;',
  }[style];
  const color = style === 'navy' || style === 'plum' ? '#FFFFFF' : '#111111';
  return `
              <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="margin-top:20px; ${look} border-radius:14px;">
                <tr>
                  <td style="padding:16px; ${F} font-size:16px; line-height:24px; color:${color}; text-align:left;">
                    ${html}
                  </td>
                </tr>
              </table>`;
}

function button(text, href, { bg = '#F7B84B', color = '#111111', center = false } = {}) {
  return `
              <table role="presentation" border="0" cellpadding="0" cellspacing="0" class="btn" style="margin:${center ? '0 auto' : '20px 0 0 0'};">
                <tr>
                  <td align="center" bgcolor="${bg}" style="border-radius:14px;">
                    <a href="${esc(href)}" target="_blank" style="display:inline-block; padding:16px 28px; ${F} font-size:17px; font-weight:bold; color:${color}; text-decoration:none; border-radius:14px;">${esc(text)}</a>
                  </td>
                </tr>
              </table>`;
}

const footer = `
    <!-- FOOTER -->
    <tr>
      <td class="px-24" style="padding:0 24px 30px 24px; ${F}">
        <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color:#FFFFFF; border-radius:18px;">
          <tr>
            <td class="card-pad" style="padding:24px 26px; ${F}">
              <p style="margin:0 0 10px 0; text-align:center; font-size:13px; font-weight:bold; letter-spacing:2px; color:#4A244E; text-transform:uppercase;">&#9728; TheDailyHoroscope4U &#9789;</p>
              <p style="margin:0 0 8px 0; font-size:13px; line-height:20px; color:#111111;">You are receiving this because you subscribed to TheDailyHoroscope4U.com updates.</p>
              <p style="margin:0 0 8px 0; font-size:13px; line-height:20px; color:#111111;">Reply to this email anytime. We read every message and use replies to shape future readings.</p>
              <p style="margin:0 0 8px 0; font-size:13px; line-height:20px; color:#111111;">Website: <a href="https://thedailyhoroscope4u.com/" target="_blank" style="color:#4A244E; text-decoration:underline; font-weight:bold;">https://thedailyhoroscope4u.com/</a></p>
              <p style="margin:0 0 8px 0; font-size:13px; line-height:20px; color:#111111;">{{sender_legal_name}}</p>
              <p style="margin:0 0 12px 0; font-size:13px; line-height:20px; color:#111111;">{{physical_address}}</p>
              <p style="margin:0; font-size:13px; line-height:20px; color:#111111;">
                <a href="{{unsubscribe_link}}" target="_blank" style="color:#4A244E; text-decoration:underline; font-weight:bold;">Unsubscribe</a>
                &nbsp;&nbsp;|&nbsp;&nbsp;
                <a href="{{manage_preferences_link}}" target="_blank" style="color:#4A244E; text-decoration:underline; font-weight:bold;">Manage preferences</a>
                &nbsp;&nbsp;|&nbsp;&nbsp;
                <a href="{{view_in_browser_url}}" target="_blank" style="color:#4A244E; text-decoration:underline; font-weight:bold;">View in browser</a>
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>

  </table>

  <!--[if mso | IE]>
  </td></tr></table>
  <![endif]-->
  </center>

</body>
</html>
`;

const txtFooter = `===============================================
THEDAILYHOROSCOPE4U

You are receiving this because you subscribed to TheDailyHoroscope4U.com updates.
Reply to this email anytime. We read every message and use replies to shape future readings.

Website: https://thedailyhoroscope4u.com/
{{sender_legal_name}}
{{physical_address}}

Unsubscribe: {{unsubscribe_link}}
Manage preferences: {{manage_preferences_link}}
View in browser: {{view_in_browser_url}}
===============================================
`;

const rule = '-----------------------------------------------';

export function newsletter(config, m) {
  const link = (go, content) => campaignLink(config, m, go, content);
  const n = m.newsletter;
  const M = m.monthName;
  const focusCard = (c, i) => {
    const borders = ['#F7B84B', '#4A244E', '#F27C6A', '#10162F'];
    const padding = ['0 6px 12px 0', '0 0 12px 6px', '0 6px 0 0', '0 0 0 6px'][i];
    const cls = i === 3 ? 'stack-col' : 'stack-col stack-pad';
    return `                  <td class="${cls}" width="50%" valign="top" style="padding:${padding};">
                    <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color:#FFF8EE; border:2px solid ${borders[i]}; border-radius:14px;">
                      <tr><td style="padding:16px; ${F}">
                        <p style="margin:0 0 6px 0; font-size:16px; font-weight:bold; color:#4A244E;">${c.glyph} ${esc(c.title)}</p>
                        <p style="margin:0; font-size:14px; line-height:22px; color:#111111;">${esc(c.text)} Reply <strong style="color:#F27C6A;">${c.keyword}</strong> ${esc(c.tail)}</p>
                      </td></tr>
                    </table>
                  </td>`;
  };
  const keywords = m.focus.cards.map(c => c.keyword);
  const keywordLine = keywords.slice(0, -1).join(', ') + ', or ' + keywords.at(-1);
  const signRows = SIGN_ROWS.map(([id, name, glyph], i) => `                <tr><td style="padding:11px 0;${i < 11 ? ' border-bottom:1px solid #F0E3D0;' : ''}"><p style="margin:0; font-size:15px; line-height:23px; color:#111111;"><strong style="color:#4A244E;">${glyph} ${name}</strong> &mdash; ${esc(m.signs[id])}</p></td></tr>`).join('\n');
  const ritualSteps = m.ritual.steps.map((s, i) => `                  <p style="margin:0${i === m.ritual.steps.length - 1 ? '' : ' 0 9px 0'}; font-size:16px; line-height:24px; color:#111111;"><strong style="color:#F7B84B;">${i + 1}.</strong> ${esc(s)}</p>`).join('\n');
  const votes = m.vote.options.map((o, i) => `                <tr><td style="padding:6px 0; font-size:16px; line-height:24px; color:#FFFFFF;"><strong style="color:#F7B84B;">${'ABCDEF'[i]}.</strong> ${esc(o)}</td></tr>`).join('\n');

  const html = head(m.theme.title, n.preheader)
    + section('SECTION 1: HERO', '#10162F', '36px 30px 32px 30px', [
      `              <p style="margin:0 0 12px 0; font-size:12px; font-weight:bold; letter-spacing:2px; color:#F7B84B; text-transform:uppercase;">${esc(m.theme.kicker)} &#9728;</p>`,
      `              <h1 class="h1" style="margin:0 0 10px 0; ${F} font-size:38px; line-height:44px; color:#FFFFFF; font-weight:bold;">${esc(m.theme.title)}</h1>`,
      `              <p style="margin:0 0 20px 0; ${F} font-size:19px; line-height:27px; color:#F7B84B; font-weight:bold;">${esc(m.theme.subhead)}</p>`,
      ...m.hero.paragraphs.map(p => `              <p style="margin:0 0 14px 0; font-size:17px; line-height:27px; color:#FFFFFF;">${esc(p)}</p>`),
      `              <p style="margin:0; font-size:18px; line-height:28px; color:#F7B84B; font-weight:bold;">${esc(m.hero.pull)}</p>`,
      button(n.buttons.hero, link('today', 'nl_hero')),
      replyBox(`<strong style="color:#F7B84B;">Reply with one word:</strong> ${esc(m.hero.reply)}. ${esc(m.hero.replyNote)}`, 'plum'),
    ].join('\n'))
    + spacer
    + section('SECTION 2: COSMIC WEATHER', '#FFFFFF', '30px 28px', [
      label(`&#9788; ${esc(m.weather.label)}`, '#F27C6A'), h2(esc(m.weather.title), '#10162F'), paras(m.weather.paragraphs, '#111111'),
      replyBox(`<strong style="color:#4A244E;">Reply and tell us:</strong> ${esc(m.weather.reply)}`),
    ].join('\n'))
    + spacer
    + `
    <!-- SECTION 3: PICK YOUR FOCUS -->
    <tr>
      <td class="px-24" style="padding:0 24px;">
        <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color:#FFFFFF; border-radius:20px;">
          <tr>
            <td class="card-pad" style="padding:30px 28px 8px 28px; ${F}">
${label(`&#10022; ${esc(m.focus.label)}`, '#F27C6A')}
              <h2 class="h2" style="margin:0 0 10px 0; ${F} font-size:26px; line-height:32px; color:#10162F; font-weight:bold;">${esc(m.focus.title)}</h2>
              <p style="margin:0 0 4px 0; font-size:16px; line-height:25px; color:#111111;">${esc(m.focus.intro)}</p>
            </td>
          </tr>
          <tr>
            <td class="card-pad" style="padding:12px 22px 8px 22px;">
              <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%">
                <tr>
${focusCard(m.focus.cards[0], 0)}
${focusCard(m.focus.cards[1], 1)}
                </tr>
                <tr>
${focusCard(m.focus.cards[2], 2)}
${focusCard(m.focus.cards[3], 3)}
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td class="card-pad" style="padding:8px 28px 28px 28px;">
              <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color:#10162F; border-radius:14px;">
                <tr>
                  <td style="padding:16px; ${F} font-size:16px; line-height:24px; color:#FFFFFF;">
                    <strong style="color:#F7B84B;">Reply ${keywordLine}.</strong> One word is all it takes.
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </td>
    </tr>
`
    + spacer
    + `
    <!-- SECTION 4: SIGN BY SIGN -->
    <tr>
      <td class="px-24" style="padding:0 24px;">
        <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color:#FFFFFF; border-radius:20px;">
          <tr>
            <td class="card-pad" style="padding:30px 28px 6px 28px; ${F}">
${label('&#9737; Sign By Sign', '#F27C6A')}
              <h2 class="h2" style="margin:0 0 10px 0; ${F} font-size:26px; line-height:32px; color:#10162F; font-weight:bold;">Your ${M} Mini Reading By Sign</h2>
              <p style="margin:0; font-size:16px; line-height:25px; color:#111111;">Find your sign, take the sentence you need, and leave the rest.</p>
            </td>
          </tr>
          <tr>
            <td class="card-pad" style="padding:12px 28px 24px 28px; ${F}">
              <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%">
${signRows}
              </table>
              <p style="margin:18px 0 0 0; font-size:16px; line-height:25px; color:#111111;">That is the month. Your sign also gets a fresh, short reading every single day of ${M}.</p>
${button(n.buttons.signs, link('today', 'nl_signs'))}
${replyBox('<strong style="color:#4A244E;">Reply with your sign</strong> and one word for what you want more of this month.', 'cream', '#F27C6A')}
            </td>
          </tr>
        </table>
      </td>
    </tr>
`
    + spacer
    + section('SECTION 5: WEEK CARD', '#4A244E', '30px 28px', [
      label(`&#9733; ${esc(n.cardTeaser.label)}`, '#F7B84B'), h2(esc(n.cardTeaser.title), '#FFFFFF'), paras([n.cardTeaser.text], '#FFFFFF'),
      button(n.buttons.card, link('card', 'nl_card')),
    ].join('\n'))
    + spacer
    + section('SECTION 6: LOVE NOTE', '#F27C6A', '30px 28px', [
      label('&#9825; Heart Check', '#FFFFFF'), h2(esc(m.love.title), '#FFFFFF'), paras(m.love.paragraphs, '#FFFFFF'),
      `              <p style="margin:14px 0 0 0; font-size:16px; line-height:26px; color:#FFFFFF;">Curious about the two of you? Pick your sign and theirs, and see this week's love weather.</p>`,
      button(n.buttons.love, link('love', 'nl_love'), { bg: '#10162F', color: '#FFFFFF' }),
      replyBox(`<strong style="color:#F27C6A;">Reply with one word:</strong> ${esc(m.love.reply)}.`, 'white'),
    ].join('\n'))
    + spacer
    + section('SECTION 7: MONEY AND TIMING', '#FFFFFF', '30px 28px', [
      label('&#9788; Money Mood', '#F27C6A'), h2(esc(m.money.title), '#10162F'), paras(m.money.paragraphs, '#111111'),
      replyBox(`<strong style="color:#4A244E;">Reply ${m.money.replyKeyword}</strong> ${esc(m.money.replyTail)}`),
    ].join('\n'))
    + spacer
    + section('SECTION 8: ENERGY', '#FFFFFF', '30px 28px', [
      label(`&#9737; ${esc(m.energy.label)}`, '#F27C6A'), h2(esc(m.energy.title), '#10162F'), paras(m.energy.paragraphs, '#111111'),
      replyBox(`<strong style="color:#4A244E;">Reply ${m.energy.replyKeyword}</strong> ${esc(m.energy.replyTail)}`, 'cream', '#F27C6A'),
    ].join('\n'))
    + spacer
    + section('SECTION 9: RITUAL', '#FFFFFF', '30px 28px', [
      label('&#9789; Small Ritual', '#F27C6A'), h2(esc(m.ritual.title), '#10162F'),
      `              <p style="margin:0 0 14px 0; font-size:16px; line-height:25px; color:#111111;">${esc(m.ritual.intro)}</p>`,
      `
              <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color:#FFF8EE; border-radius:14px;">
                <tr><td style="padding:18px; ${F}">
${ritualSteps}
                </td></tr>
              </table>`,
      button(n.buttons.ritual, link('ritual', 'nl_ritual')),
      replyBox(`<strong style="color:#F7B84B;">Reply ${m.ritual.replyKeyword}</strong> ${esc(m.ritual.replyTail)}`, 'navy'),
    ].join('\n'))
    + spacer
    + section('SECTION 10: COMMUNITY', '#4A244E', '30px 28px', [
      label(`&#9733; ${esc(m.vote.label)}`, '#F7B84B'),
      `              <h2 class="h2" style="margin:0 0 12px 0; ${F} font-size:26px; line-height:32px; color:#FFFFFF; font-weight:bold;">Tell Us What You Want More Of</h2>`,
      `              <p style="margin:0 0 16px 0; font-size:16px; line-height:25px; color:#FFFFFF;">We want this to feel like your daily note, not a horoscope sent to everyone and no one.</p>`,
      `
              <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%">
${votes}
              </table>`,
      replyBox('<strong style="color:#4A244E;">Just reply with the letter or topic.</strong> One tap is all it takes.', 'white').replace('margin-top:20px', 'margin-top:16px'),
    ].join('\n'))
    + spacer
    + section('SECTION 11: LIGHT ENTERTAINMENT', '#F7B84B', '30px 28px', [
      label('&#9728; A Little Sun', '#4A244E'),
      `              <h2 class="h2" style="margin:0 0 12px 0; ${F} font-size:26px; line-height:32px; color:#10162F; font-weight:bold;">${esc(m.smile.title)}</h2>`,
      `              <p style="margin:0 0 8px 0; font-size:18px; line-height:27px; color:#10162F; font-weight:bold;">${esc(m.smile.question)}</p>`,
      `              <p style="margin:0 0 14px 0; font-size:16px; line-height:26px; color:#10162F;">${esc(m.smile.answer)}</p>`,
      `              <p style="margin:0; font-size:16px; line-height:26px; color:#10162F;">This month we roasted all twelve signs. Yours is waiting, and there is a new one every Friday.</p>`,
      button(n.buttons.roast, link('roast', 'nl_roast'), { bg: '#10162F', color: '#FFFFFF' }),
      replyBox('<strong style="color:#F7B84B;">Reply with your sign</strong> and tell us if we got it right.', 'navy'),
    ].join('\n'))
    + spacer
    + section('SECTION 12: SOFT CTA', '#10162F', '34px 28px', [
      `              <p style="margin:0 0 8px 0; font-size:12px; font-weight:bold; letter-spacing:2px; color:#F7B84B; text-transform:uppercase;">Daily Reset</p>`,
      `              <h2 class="h2" style="margin:0 0 10px 0; ${F} font-size:27px; line-height:33px; color:#FFFFFF; font-weight:bold;">Read Your Daily Horoscope</h2>`,
      `              <p style="margin:0 0 22px 0; font-size:16px; line-height:25px; color:#FFFFFF;">Your daily reading is a quick reset for mood, love, timing, and small decisions. A new one opens every morning in ${M}.</p>`,
      button(n.buttons.cta, link('today', 'nl_cta'), { center: true }),
      replyBox('<strong style="color:#4A244E;">Or just reply with your sign,</strong> and tell us what kind of guidance you want next.', 'white').replace('margin-top:20px', 'margin-top:24px'),
    ].join('\n'), 'center')
    + spacer
    + footer;

  const signTxt = SIGN_ROWS.map(([id, name]) => `${name.toUpperCase()} - ${m.signs[id]}`).join('\n\n');
  const txt = `SUBJECT LINE RECOMMENDATION: ${n.subject}
PREHEADER RECOMMENDATION: ${n.preheader}

SUBJECT LINE OPTIONS:
${n.subjectOptions.map((s, i) => `${i + 1}. ${s}`).join('\n')}

PREHEADER OPTIONS:
${n.preheaderOptions.map((s, i) => `${i + 1}. ${s}`).join('\n')}

===============================================
THEDAILYHOROSCOPE4U
Your daily cosmic check-in for mood, love, timing, and small decisions.
===============================================

${m.theme.title.toUpperCase()}
${m.theme.subhead}

${m.hero.paragraphs.join('\n\n')}

${m.hero.pull}

${n.buttons.hero}:
${link('today', 'nl_hero')}

>> Reply with one word: ${m.hero.reply}. ${m.hero.replyNote}

${rule}
${m.weather.title.toUpperCase()}
${m.weather.label}

${m.weather.paragraphs.join('\n\n')}

>> Reply and tell us: ${m.weather.reply}

${rule}
${m.focus.title.toUpperCase()}

${m.focus.intro}

${m.focus.cards.map(c => `- ${c.title.toUpperCase()}: ${c.text} Reply ${c.keyword} ${c.tail}`).join('\n')}

>> Reply ${keywordLine}. One word is all it takes.

${rule}
YOUR ${M.toUpperCase()} MINI READING BY SIGN
Find your sign, take the sentence you need, and leave the rest.

${signTxt}

That is the month. Your sign also gets a fresh, short reading every single day of ${M}.

${n.buttons.signs}:
${link('today', 'nl_signs')}

>> Reply with your sign and one word for what you want more of this month.

${rule}
${n.cardTeaser.title.toUpperCase()}

${n.cardTeaser.text}

${n.buttons.card}:
${link('card', 'nl_card')}

${rule}
${m.love.title.toUpperCase()}

${m.love.paragraphs.join('\n\n')}

Curious about the two of you? Pick your sign and theirs, and see this week's love weather.

${n.buttons.love}:
${link('love', 'nl_love')}

>> Reply with one word: ${m.love.reply}.

${rule}
${m.money.title.toUpperCase()}

${m.money.paragraphs.join('\n\n')}

>> Reply ${m.money.replyKeyword} ${m.money.replyTail}

${rule}
${m.energy.title.toUpperCase()}

${m.energy.paragraphs.join('\n\n')}

>> Reply ${m.energy.replyKeyword} ${m.energy.replyTail}

${rule}
${m.ritual.title.toUpperCase()}
${m.ritual.intro}

${m.ritual.steps.map((s, i) => `${i + 1}. ${s}`).join('\n')}

${n.buttons.ritual}:
${link('ritual', 'nl_ritual')}

>> Reply ${m.ritual.replyKeyword} ${m.ritual.replyTail}

${rule}
TELL US WHAT YOU WANT MORE OF

We want this to feel like your daily note, not a horoscope sent to everyone and no one.

${m.vote.options.map((o, i) => `${'ABCDEF'[i]}. ${o}`).join('\n')}

>> Just reply with the letter or topic. One tap is all it takes.

${rule}
${m.smile.title.toUpperCase()}

${m.smile.question}
${m.smile.answer}

This month we roasted all twelve signs. Yours is waiting, and there is a new one every Friday.

${n.buttons.roast}:
${link('roast', 'nl_roast')}

>> Reply with your sign and tell us if we got it right.

${rule}
READ YOUR DAILY HOROSCOPE

Your daily reading is a quick reset for mood, love, timing, and small decisions. A new one opens every morning in ${M}.

${n.buttons.cta}:
${link('today', 'nl_cta')}

>> Or just reply with your sign, and tell us what kind of guidance you want next.

${txtFooter}`;
  return { html, txt };
}

export function clickEmail(config, m, e) {
  const href = campaignLink(config, m, e.go, e.id);
  const html = head(e.headline, e.preheader)
    + section('HERO', '#10162F', '36px 30px 34px 30px', [
      `              <p style="margin:0 0 12px 0; font-size:12px; font-weight:bold; letter-spacing:2px; color:#F7B84B; text-transform:uppercase;">${esc(e.kicker)} &#10022;</p>`,
      `              <h1 class="h1" style="margin:0 0 18px 0; ${F} font-size:34px; line-height:40px; color:#FFFFFF; font-weight:bold;">${esc(e.headline)}</h1>`,
      ...e.paragraphs.map(p => `              <p style="margin:0 0 14px 0; font-size:17px; line-height:27px; color:#FFFFFF;">${esc(p)}</p>`),
      button(e.button, href).replace('margin:20px 0 0 0', 'margin:10px 0 0 0'),
      `              <p style="margin:18px 0 0 0; font-size:14px; line-height:22px; color:#FFFFFF;">Button not working? Open this link: <a href="${esc(href)}" target="_blank" style="color:#F7B84B; font-weight:bold; text-decoration:underline;">${esc(config.site.origin.replace('https://', ''))}</a></p>`,
    ].join('\n'))
    + spacer
    + section('NOTE', '#FFFFFF', '22px 26px', [
      `              <p style="margin:0; font-size:16px; line-height:25px; color:#111111;">${esc(e.ps)}</p>`,
      replyBox('<strong style="color:#4A244E;">Reply with your sign</strong> and tell us what you got. We read every message.').replace('margin-top:20px', 'margin-top:16px'),
    ].join('\n'))
    + spacer
    + footer;
  const txt = `SUBJECT LINE RECOMMENDATION: ${e.subject}
PREHEADER RECOMMENDATION: ${e.preheader}

SUBJECT LINE OPTIONS:
${e.subjectOptions.map((s, i) => `${i + 1}. ${s}`).join('\n')}

WHEN TO SEND: ${e.sendHint}

===============================================
THEDAILYHOROSCOPE4U
Your daily cosmic check-in for mood, love, timing, and small decisions.
===============================================

${e.headline.toUpperCase()}

${e.paragraphs.join('\n\n')}

${e.button}:
${href}

${e.ps}

>> Reply with your sign and tell us what you got. We read every message.

${txtFooter}`;
  return { html, txt };
}
