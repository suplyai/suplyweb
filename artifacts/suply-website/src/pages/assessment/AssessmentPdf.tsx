import {
  Document, Page, Text, View, StyleSheet, pdf, Font, Link, Image,
} from '@react-pdf/renderer';
import React from 'react';
import {
  CATEGORIES, MODES, MATURITY, DIMENSIONS, COPY,
  type CategoryKey, type ModeKey, type MaturityKey, type Lang, type Selections,
  type Category, type Mode,
  getStage4Text, getScorecard, countScores, getGapSummary,
  getFailedDimensions, byMode, placeLabel,
} from './assessmentData';

// Keep words whole: the built-in PDF font otherwise splits them ("evi-dence").
Font.registerHyphenationCallback((word) => [word]);

// Built-in PDF fonts only — no remote font loading (avoids CORS failures)
// Helvetica = regular, Helvetica-Bold = bold/headings

// ─── Styles ───────────────────────────────────────────────────────────────────

const BLACK = '#0A0A0A';
const WHITE = '#FFFFFF';
const OFFWHITE = '#F5F4F0';
const ACCENT = '#10B981'; // emerald
const MID = '#6B7280';
const BORDER = '#E5E3DC';
const AMBER = '#D97706';
const RED = '#DC2626';

const s = StyleSheet.create({
  page: { fontFamily: 'Helvetica', backgroundColor: WHITE, paddingHorizontal: 48, paddingVertical: 44 },
  coverPage: { fontFamily: 'Helvetica', backgroundColor: BLACK, paddingHorizontal: 48, paddingVertical: 56, flexDirection: 'column', justifyContent: 'space-between' },

  // Text
  coverEyebrow: { fontFamily: 'Helvetica-Bold', fontSize: 11, color: '#CCCCCC', letterSpacing: 2, textTransform: 'uppercase', marginBottom: 16 },
  coverTitle: { fontFamily: 'Helvetica-Bold', fontSize: 36, color: WHITE, textTransform: 'uppercase', lineHeight: 1.05, marginBottom: 20 },
  coverSub: { fontFamily: 'Helvetica', fontSize: 13, color: '#CCCCCC', lineHeight: 1.7, maxWidth: 400, marginBottom: 32 },
  coverMeta: { fontFamily: 'Helvetica', fontSize: 10, color: '#CCCCCC', lineHeight: 1.6 },

  sectionLabel: { fontFamily: 'Helvetica-Bold', fontSize: 9, color: MID, letterSpacing: 1.5, textTransform: 'uppercase', marginBottom: 10 },
  h1: { fontFamily: 'Helvetica-Bold', fontSize: 26, color: BLACK, textTransform: 'uppercase', lineHeight: 1.05, marginBottom: 12 },
  h2: { fontFamily: 'Helvetica-Bold', fontSize: 20, color: BLACK, textTransform: 'uppercase', lineHeight: 1.05, marginBottom: 10 },
  h3: { fontFamily: 'Helvetica-Bold', fontSize: 12, color: BLACK, marginBottom: 5 },
  body: { fontFamily: 'Helvetica', fontSize: 10.5, color: '#444', lineHeight: 1.72 },
  bodyBold: { fontFamily: 'Helvetica-Bold', fontSize: 10.5, color: BLACK, lineHeight: 1.72 },
  small: { fontFamily: 'Helvetica', fontSize: 9, color: MID, lineHeight: 1.6 },
  micro: { fontFamily: 'Helvetica', fontSize: 8, color: '#AAA', lineHeight: 1.5 },

  // Layout
  row: { flexDirection: 'row' },
  col: { flexDirection: 'column' },
  gap4: { marginBottom: 4 },
  gap8: { marginBottom: 8 },
  gap12: { marginBottom: 12 },
  gap16: { marginBottom: 16 },
  gap20: { marginBottom: 20 },
  gap28: { marginBottom: 28 },
  gap36: { marginBottom: 36 },

  // Divider
  divider: { borderBottom: `1px solid ${BORDER}`, marginVertical: 16 },

  // Card / box
  card: { backgroundColor: OFFWHITE, borderRadius: 8, padding: 14, marginBottom: 10 },
  cardDark: { backgroundColor: BLACK, borderRadius: 8, padding: 14, marginBottom: 10 },
  pill: { borderRadius: 100, paddingHorizontal: 7, paddingVertical: 2, marginRight: 4, marginBottom: 4 },

  // Scorecard
  tableHeader: { flexDirection: 'row', backgroundColor: OFFWHITE, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 6, marginBottom: 2 },
  tableRow: { flexDirection: 'row', paddingHorizontal: 12, paddingVertical: 7, borderBottom: `1px solid ${BORDER}` },
  tableCell7: { flex: 7 },
  tableCell3: { flex: 3, textAlign: 'right' },
  tableCell2: { flex: 2, textAlign: 'right' },

  // Page number
  pageNum: { position: 'absolute', bottom: 28, right: 48, fontSize: 9, color: '#CCC', fontFamily: 'Helvetica' },
  logo: { fontSize: 10, fontFamily: 'Helvetica-Bold', color: '#666', letterSpacing: 1, textTransform: 'uppercase' },
  logoMark: { fontFamily: 'Helvetica-Bold', fontSize: 28, color: WHITE, letterSpacing: 4, textTransform: 'uppercase', marginBottom: 6 },
});

// ─── Helpers ──────────────────────────────────────────────────────────────────

function ScoreText({ score, lang }: { score: 'pass'|'partial'|'fail'; lang: Lang }) {
  const label = score === 'pass' ? (lang === 'en' ? 'Meets good' : 'Cumple')
    : score === 'partial' ? (lang === 'en' ? 'Partial' : 'Parcial')
    : (lang === 'en' ? 'Gap' : 'Brecha');
  const color = score === 'pass' ? ACCENT : score === 'partial' ? AMBER : RED;
  return <Text style={{ ...s.small, color, fontWeight: 600 }}>{label}</Text>;
}

function PageNum({ n }: { n: number }) {
  return <Text style={s.pageNum} fixed>{n}</Text>;
}

function SectionDivider() {
  return <View style={s.divider} />;
}

// ─── Cover page ───────────────────────────────────────────────────────────────

function CoverPage({ cat, mode, maturity, origin, dest, name, companyName, lang }: {
  cat: Category; mode: Mode; maturity: MaturityKey;
  origin: string; dest: string; name: string; companyName: string; lang: Lang;
}) {
  const mat = MATURITY[maturity];
  const dateStr = new Date().toLocaleDateString(lang === 'en' ? 'en-GB' : 'es-ES', { year: 'numeric', month: 'long', day: 'numeric' });
  const titleLine = `${cat.label[lang]} ${byMode(mode, lang)}`;
  const parts = [origin, dest].filter(Boolean);
  const metaLine = parts.length ? `${lang === 'en' ? 'Example lane' : 'Ruta de ejemplo'}: ${parts.join(` ${lang === 'en' ? 'to' : 'a'} `)}` : '';

  const logoUrl = `${window.location.origin}/logo_white%20(1).png`;

  return (
    <Page size="A4" style={s.coverPage}>
      <View>
        <Image src={logoUrl} style={{ height: 24, width: 'auto', marginBottom: 14, objectFit: 'contain', objectPositionX: 0 }} />
        <Text style={[s.coverEyebrow, { marginBottom: 24 }]}>{lang === 'en' ? 'Cold Chain Monitoring Assessment' : 'Evaluación de Monitoreo de Cadena de Frío'}</Text>
        {(name || companyName) ? <Text style={[s.coverMeta, { marginBottom: 12, color: '#AAAAAA' }]}>{lang === 'en' ? 'Prepared for' : 'Preparado para'}: {[name, companyName].filter(Boolean).join(', ')}</Text> : null}
        <Text style={s.coverTitle}>{titleLine}</Text>
        {metaLine ? <Text style={[s.coverMeta, { marginBottom: 8 }]}>{metaLine}</Text> : null}
        <Text style={s.coverSub}>
          {lang === 'en'
            ? `What's happening on your ${cat.label.en.toLowerCase()} ${mode.label.en.toLowerCase()} lanes today, the gap it's costing you, and what closes it.`
            : `Lo que ocurre en sus rutas de ${cat.label.es.toLowerCase()} (${mode.label.es.toLowerCase()}) hoy, la brecha que le cuesta y qué la cierra.`
          }
        </Text>
      </View>
      <View>
        <View style={{ backgroundColor: '#1a1a1a', borderRadius: 8, padding: 14, marginBottom: 20 }}>
          <Text style={[s.small, { color: '#CCCCCC', marginBottom: 8 }]}>
            {lang === 'en' ? 'Assessment profile' : 'Perfil de evaluación'}
          </Text>
          <View style={{ flexDirection: 'row', gap: 24 }}>
            <View>
              <Text style={[s.micro, { color: '#AAAAAA' }]}>{lang === 'en' ? 'Category' : 'Categoría'}</Text>
              <Text style={[s.small, { color: WHITE, fontWeight: 600 }]}>{cat.label[lang]}</Text>
            </View>
            <View>
              <Text style={[s.micro, { color: '#AAAAAA' }]}>{lang === 'en' ? 'Mode' : 'Modo'}</Text>
              <Text style={[s.small, { color: WHITE, fontWeight: 600 }]}>{mode.label[lang]}</Text>
            </View>
            <View>
              <Text style={[s.micro, { color: '#AAAAAA' }]}>{lang === 'en' ? 'Current setup' : 'Configuración actual'}</Text>
              <Text style={[s.small, { color: WHITE, fontWeight: 600 }]}>{mat.detail[lang]}</Text>
            </View>
          </View>
        </View>
        <Text style={[s.coverMeta, { marginBottom: 4 }]}>{dateStr}</Text>
        <Text style={s.coverMeta}>simon@suply.ai · suply.ai/assessment</Text>
      </View>
    </Page>
  );
}

// ─── Exec Summary ─────────────────────────────────────────────────────────────

function ExecSummaryPage({ cat, mode, maturity, origin, dest, lang }: {
  cat: Category; mode: Mode; maturity: MaturityKey;
  origin: string; dest: string; lang: Lang;
}) {
  const { pass, partial } = countScores(maturity);
  const canAnswer = pass + partial;
  const failed = getFailedDimensions(maturity, lang);
  const mat = MATURITY[maturity];
  const scorecard = getScorecard(maturity);

  const summary = lang === 'en'
    ? `This assessment covers a ${cat.label.en.toLowerCase()} operation primarily using ${mode.label.en.toLowerCase()} transport${origin ? ` out of ${origin}` : ''}${dest ? ` into ${dest}` : ''}. Current monitoring maturity: ${mat.detail.en}.`
    : `Esta evaluación cubre una operación de ${cat.label.es.toLowerCase()} que utiliza principalmente transporte ${mode.label.es.toLowerCase()}${origin ? ` desde ${origin}` : ''}${dest ? ` hacia ${dest}` : ''}. Madurez de monitoreo actual: ${mat.detail.es}.`;

  const finding = lang === 'en'
    ? `The current setup addresses ${canAnswer} of 9 assessment dimensions. Critical gaps: ${failed.slice(0,4).join(', ')}.`
    : `La configuración actual aborda ${canAnswer} de 9 dimensiones. Brechas críticas: ${failed.slice(0,4).join(', ')}.`;

  const rec = lang === 'en'
    ? 'Deploy Suply across all shipments to close the explanation, responsibility, and settlement gaps — and protect trading relationships with a shared, multilingual source of truth.'
    : 'Implemente Suply en todos los envíos para cerrar las brechas de explicación, responsabilidad y liquidación — y proteger las relaciones comerciales con una fuente de verdad compartida y multilingüe.';

  return (
    <Page size="A4" style={s.page}>
      <PageNum n={1} />
      <Text style={s.sectionLabel}>{lang === 'en' ? '1. Executive Summary' : '1. Resumen Ejecutivo'}</Text>
      <Text style={[s.h1, s.gap16]}>{lang === 'en' ? 'Executive Summary' : 'Resumen Ejecutivo'}</Text>

      <View style={[s.card, s.gap16]}>
        <Text style={s.body}>{summary}</Text>
      </View>

      <SectionDivider />
      <Text style={s.h3}>{lang === 'en' ? 'Headline finding' : 'Hallazgo principal'}</Text>
      <Text style={[s.body, s.gap16]}>{finding}</Text>

      <SectionDivider />
      <Text style={s.h3}>{lang === 'en' ? 'Recommendation' : 'Recomendación'}</Text>
      <Text style={[s.body, s.gap16]}>{rec}</Text>

      <SectionDivider />
      <Text style={[s.h3, { marginBottom: 10 }]}>{lang === 'en' ? 'Dimensions at a glance' : 'Dimensiones de un vistazo'}</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 16 }}>
        {scorecard.map((dim) => (
          <View key={dim.key} style={{ flexDirection: 'row', alignItems: 'center', gap: 7, width: '46%', paddingVertical: 6, borderBottom: `1px solid ${BORDER}` }}>
            <View style={{ width: 7, height: 7, borderRadius: 3.5, backgroundColor: dim.score === 'pass' ? ACCENT : dim.score === 'partial' ? AMBER : RED, flexShrink: 0 }} />
            <Text style={[s.small, { flex: 1, color: BLACK }]}>{dim.label[lang]}</Text>
            <ScoreText score={dim.score} lang={lang} />
          </View>
        ))}
      </View>
    </Page>
  );
}

// ─── Current state + What goes wrong ─────────────────────────────────────────

function CurrentStatePage({ cat, mode, maturity, lang }: {
  cat: Category; mode: Mode; maturity: MaturityKey; lang: Lang;
}) {
  const mat = MATURITY[maturity];
  const { opener, journey } = getStage4Text(cat, mode, maturity, lang);

  const canDo = lang === 'en'
    ? maturity === 'none'
      ? 'Relies on the carrier. Learns of problems on arrival. No monitoring record.'
      : maturity === 'loggers'
      ? 'Has a temperature record. Can show a temperature moved. Cannot transmit mid-journey. Cannot act before arrival.'
      : maturity === 'mixed'
      ? 'Live tracking and alerts on priority loads; a temperature record on the rest, read on arrival. What caused a problem, and who was responsible, is still worked out by hand.'
      : 'Follows every tracked load live, with alerts in time to act. What caused a problem, and who was responsible, is still worked out by hand.'
    : maturity === 'none'
      ? 'Depende del transportista. Se entera de los problemas a la llegada. Sin registro de monitoreo.'
      : maturity === 'loggers'
      ? 'Tiene un registro de temperatura. Puede mostrar que la temperatura cambió. No puede transmitir durante el trayecto. No puede actuar antes de la llegada.'
      : maturity === 'mixed'
      ? 'Seguimiento y alertas en vivo en las cargas prioritarias; un registro de temperatura en el resto, leído a la llegada. Qué causó un problema, y quién fue responsable, todavía se averigua a mano.'
      : 'Sigue en vivo cada carga rastreada, con alertas a tiempo para actuar. Qué causó un problema, y quién fue responsable, todavía se averigua a mano.';

  return (
    <Page size="A4" style={s.page}>
      <PageNum n={2} />
      <Text style={s.sectionLabel}>{lang === 'en' ? '2. Where You Are Today' : '2. Dónde Está Hoy'}</Text>
      <Text style={[s.h2, s.gap12]}>{lang === 'en' ? 'Current monitoring setup' : 'Configuración de monitoreo actual'}</Text>
      <View style={[s.card, s.gap12]}>
        <Text style={s.h3}>{mat.label[lang]}</Text>
        <Text style={s.body}>{mat.description[lang]}</Text>
        <View style={s.divider} />
        <Text style={[s.small, { color: MID }]}>{lang === 'en' ? 'What it can do:' : 'Lo que puede hacer:'}</Text>
        <Text style={s.body}>{canDo}</Text>
      </View>

      <View style={[s.divider, { marginVertical: 10 }]} />
      <Text style={s.sectionLabel}>{lang === 'en' ? '3. What Goes Wrong' : '3. Lo Que Sale Mal'}</Text>
      <Text style={[s.h2, s.gap12]}>{cat.label[lang]} {byMode(mode, lang)}</Text>

      <View style={[s.card, { borderLeft: `3px solid ${BORDER}`, backgroundColor: '#FAFAF8' }, s.gap12]}>
        <Text style={[s.body, { fontStyle: 'italic' }]}>{opener}</Text>
      </View>

      <Text style={[s.h3, s.gap4]}>{lang === 'en' ? 'The journey' : 'El trayecto'} · {mode.defaultTransit} {mode.transitUnit[lang]}</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: 10 }}>
        {mode.legs[lang].map((leg, i) => (
          <Text key={leg} style={[s.small, { color: MID, marginRight: 4, marginBottom: 3 }]}>
            {leg}{i < mode.legs[lang].length - 1 ? ' ›' : ''}
          </Text>
        ))}
      </View>
      <Text style={[s.body, s.gap12]}>{journey}</Text>

      <View style={s.card}>
        <Text style={[s.small, { fontWeight: 600, color: MID, marginBottom: 6 }]}>
          {lang === 'en' ? 'Top failure points' : 'Principales puntos de fallo'}
        </Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
          {cat.failurePoints[lang].map(fp => (
            <Text key={fp} style={[s.small, { color: BLACK, backgroundColor: WHITE, borderRadius: 100, paddingHorizontal: 9, paddingVertical: 3 }]}>{fp}</Text>
          ))}
        </View>
      </View>
    </Page>
  );
}

// ─── Then vs. Now contrast ────────────────────────────────────────────────────

function ContrastPage({ cat, mode, maturity, lang }: {
  cat: Category; mode: Mode; maturity: MaturityKey; lang: Lang;
}) {
  const headline = maturity === 'none'
    ? (lang === 'en'
        ? "You're flying blind. We tell you what happened, where, when, and who's responsible."
        : "Está volando a ciegas. Le decimos qué ocurrió, dónde, cuándo y quién es responsable.")
    : maturity === 'loggers'
    ? (lang === 'en'
        ? "Your logger tells you the temperature moved. We tell you where, when, why, and who's responsible."
        : "Su registrador le dice que la temperatura cambió. Le decimos dónde, cuándo, por qué y quién es responsable.")
    : maturity === 'mixed'
    ? (lang === 'en'
        ? "You already watch your priority loads live. We add what the readings mean, on every load: why it happened, where, and who's responsible."
        : "Ya sigue en vivo sus cargas prioritarias. Añadimos lo que significan las lecturas, en cada carga: por qué ocurrió, dónde y quién es responsable.")
    : (lang === 'en'
        ? "You already see your shipments live. We add what the readings mean: why it happened, where, and who's responsible."
        : "Ya ve sus envíos en vivo. Añadimos lo que significan las lecturas: por qué ocurrió, dónde y quién es responsable.");

  const leftLabel = maturity === 'none'
    ? (lang === 'en' ? 'What you have today' : 'Lo que tiene hoy')
    : maturity === 'loggers'
    ? (lang === 'en' ? 'What your loggers give you' : 'Lo que le dan sus registradores')
    : maturity === 'mixed'
    ? (lang === 'en' ? 'What your setup gives you' : 'Lo que le da su configuración')
    : (lang === 'en' ? 'What your tracking gives you' : 'Lo que le da su seguimiento');

  const leftBullets: string[] = maturity === 'none'
    ? (lang === 'en'
        ? ["The carrier's word on what happened", "A delivery note, sometimes with a note of damage", "No independent temperature record", "Nothing to file, show, or dispute"]
        : ["La versión del transportista sobre lo ocurrido", "Una nota de entrega, a veces con nota de daño", "Sin registro de temperatura independiente", "Nada que presentar, mostrar o disputar"])
    : maturity === 'loggers'
    ? (lang === 'en'
        ? ["A temperature, a humidity, a timestamp", "A graph at the end of the journey, readable only on download", "A PDF, a CSV, and a photo of the device", "Nothing about where in the journey, when exactly, or why"]
        : ["Una temperatura, una humedad, una marca de tiempo", "Un gráfico al final del trayecto, solo legible tras descarga", "Un PDF, un CSV y una foto del dispositivo", "Nada sobre dónde en el trayecto, cuándo exactamente ni por qué"])
    : maturity === 'mixed'
    ? (lang === 'en'
        ? ["Live location and condition on your priority loads", "Alerts in time to act on those loads", "A temperature record on the rest, read on arrival", "The why, where in the journey, and who was responsible, left for your team to work out"]
        : ["Ubicación y condición en vivo en sus cargas prioritarias", "Alertas a tiempo para actuar en esas cargas", "Un registro de temperatura en el resto, leído a la llegada", "El por qué, dónde en el trayecto y quién fue responsable, a cargo de su equipo"])
    : (lang === 'en'
        ? ["Live location and condition", "Alerts in time to act", "Readings your team interprets", "The why, where in the journey, and who was responsible, left for your team to work out"]
        : ["Ubicación y condición en vivo", "Alertas a tiempo para actuar", "Lecturas que interpreta su equipo", "El por qué, dónde en el trayecto y quién fue responsable, a cargo de su equipo"]);

  const contextTitle = mode.key === 'ocean'
    ? (lang === 'en' ? 'Vessel, route, transit, dwell' : 'Buque, ruta, tránsito, espera')
    : mode.key === 'air'
    ? (lang === 'en' ? 'Flight, tarmac, and gate-to-gate' : 'Vuelo, pista y puerta a puerta')
    : mode.key === 'road'
    ? (lang === 'en' ? 'Route, carrier, crossing, handoff' : 'Ruta, transportista, cruce, transferencia')
    : (lang === 'en' ? 'Every leg in a single continuous record' : 'Cada tramo en un registro continuo único');

  const contextSub = mode.key === 'ocean'
    ? (lang === 'en' ? 'Live position, ETAs, port congestion, transshipment events, weather.' : 'Posición en vivo, ETAs, congestión portuaria, transbordos, clima.')
    : mode.key === 'air'
    ? (lang === 'en' ? 'Flight number, airport dwell time, hub transit, offload timing.' : 'Número de vuelo, espera en aeropuerto, tránsito en hub, tiempos de descarga.')
    : mode.key === 'road'
    ? (lang === 'en' ? 'Driver, border crossing timing, temperature by road segment, handoff records.' : 'Conductor, tiempos en frontera, temperatura por tramo, registros de entrega.')
    : (lang === 'en' ? 'Ocean, air, and road legs stitched into one journey record.' : 'Tramos marítimos, aéreos y terrestres en un único registro de trayecto.');

  const bioSub = ['dairy', 'pharma'].includes(cat.key)
    ? (lang === 'en' ? 'Cold chain integrity log, tolerance breach severity, regulatory threshold in context.' : 'Registro de integridad de cadena de frío, gravedad del incumplimiento, umbral regulatorio en contexto.')
    : ['seafood', 'shellfish', 'proteins'].includes(cat.key)
    ? (lang === 'en' ? 'Protein condition curve, hold temperature, time above threshold.' : 'Curva de estado de proteínas, temperatura de bodega, tiempo por encima del umbral.')
    : ['wine', 'coffee'].includes(cat.key)
    ? (lang === 'en' ? 'Humidity, condensation risk, temperature spike severity in context.' : 'Humedad, riesgo de condensación, gravedad del pico de temperatura en contexto.')
    : (lang === 'en'
        ? `${cat.label.en} at temperature. Shelf life context, tolerance window, breach severity.`
        : `${cat.label.es} a temperatura. Contexto de vida útil, ventana de tolerancia, gravedad del incumplimiento.`);

  const portOrAirport = mode.key === 'air'
    ? (lang === 'en' ? 'airport' : 'aeropuerto')
    : (lang === 'en' ? 'port' : 'puerto');
  const vesselOrFlight = mode.key === 'air'
    ? (lang === 'en' ? 'known flight' : 'vuelo conocido')
    : (lang === 'en' ? 'known vessel or carrier' : 'buque o transportista conocido');

  const rightItems = [
    { title: contextTitle, sub: contextSub },
    {
      title: lang === 'en' ? "The biology of what's inside" : 'La biología de lo que contiene',
      sub: bioSub,
    },
    {
      title: lang === 'en' ? 'The breach in context' : 'El incumplimiento en contexto',
      sub: lang === 'en'
        ? `Not a curve in a vacuum. A spike at a known ${portOrAirport}, on a ${vesselOrFlight}.`
        : `No es una curva en el vacío. Un pico en un ${portOrAirport} conocido, en un ${vesselOrFlight}.`,
    },
    {
      title: lang === 'en' ? 'The reconstruction, automatically' : 'La reconstrucción, automáticamente',
      sub: lang === 'en'
        ? 'Built while the cargo is moving. Ready when it arrives.'
        : 'Construida mientras la carga está en movimiento. Lista cuando llega.',
    },
  ];

  return (
    <Page size="A4" style={s.page}>
      <PageNum n={3} />
      <Text style={{ fontFamily: 'Helvetica-Bold', fontSize: 19, color: BLACK, lineHeight: 1.25, marginBottom: 28, maxWidth: 460 }}>
        {headline}
      </Text>

      <View style={{ flexDirection: 'row', gap: 16, alignItems: 'flex-start' }}>
        {/* Left column: current state */}
        <View style={{ flex: 1 }}>
          <Text style={[s.sectionLabel, { marginBottom: 18 }]}>{leftLabel}</Text>
          {leftBullets.map((b, i) => (
            <View key={i} style={{ flexDirection: 'row', gap: 10, paddingVertical: 11, borderBottom: `1px solid ${BORDER}` }}>
              <Text style={[s.small, { color: '#BBBBBB', width: 10, flexShrink: 0, marginTop: 1 }]}>·</Text>
              <Text style={[s.body, { color: '#666', flex: 1 }]}>{b}</Text>
            </View>
          ))}
        </View>

        {/* Right column: Suply */}
        <View style={{ flex: 1, backgroundColor: BLACK, borderRadius: 8, padding: 18 }}>
          <Text style={[s.sectionLabel, { marginBottom: 18, color: '#777' }]}>
            {lang === 'en' ? 'What Suply gives you' : 'Lo que Suply le da'}
          </Text>
          {rightItems.map((item, i) => (
            <View key={i} style={{ marginBottom: i < rightItems.length - 1 ? 16 : 0 }}>
              <Text style={{ fontFamily: 'Helvetica-Bold', fontSize: 11, color: WHITE, marginBottom: 4, lineHeight: 1.3 }}>{item.title}</Text>
              <Text style={[s.small, { color: '#999', lineHeight: 1.65 }]}>{item.sub}</Text>
            </View>
          ))}
        </View>
      </View>
    </Page>
  );
}

// ─── What good looks like ─────────────────────────────────────────────────────

function WhatGoodPage({ lang }: { lang: Lang }) {
  const c = COPY[lang].stage5;
  return (
    <Page size="A4" style={s.page}>
      <PageNum n={4} />
      <Text style={s.sectionLabel}>{lang === 'en' ? '4. What Good Looks Like' : '4. Qué Significa Realmente "Bueno"'}</Text>
      <Text style={[s.h2, s.gap12]}>{lang === 'en' ? 'Redefining the bar' : 'Redefiniendo el estándar'}</Text>
      <Text style={[s.body, s.gap12]}>{c.intro}</Text>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 16 }}>
        {c.fiveQ.map((q, i) => (
          <View key={q} style={[s.card, { flex: 1, minWidth: 80, alignItems: 'center', marginBottom: 0, padding: 10 }]}>
            <Text style={{ fontFamily: 'Helvetica-Bold', fontSize: 14, color: '#ccc', textTransform: 'uppercase', marginBottom: 3 }}>{i+1}</Text>
            <Text style={[s.small, { textAlign: 'center', fontWeight: 600, color: BLACK }]}>{q}</Text>
          </View>
        ))}
      </View>

      <SectionDivider />
      {c.whatItRequires.split('\n\n').map((para, i) => (
        <Text key={i} style={[s.body, s.gap12]}>{para}</Text>
      ))}

      <View style={[s.cardDark, s.gap16]}>
        <Text style={{ fontFamily: 'Helvetica-Bold', fontSize: 14, color: WHITE, textTransform: 'uppercase', lineHeight: 1.3 }}>
          {c.spineLine}
        </Text>
      </View>

      <View style={{ borderRadius: 8, border: `1px solid ${BORDER}`, overflow: 'hidden', marginBottom: 16 }}>
        <View style={{ backgroundColor: OFFWHITE, paddingHorizontal: 14, paddingVertical: 10, flexDirection: 'row', alignItems: 'baseline', gap: 10, borderBottom: `1px solid ${BORDER}` }}>
          <Text style={{ fontFamily: 'Helvetica-Bold', fontSize: 22, color: BLACK }}>{c.connectivityStat}</Text>
          <Text style={[s.micro, { textTransform: 'uppercase', letterSpacing: 1 }]}>{c.connectivityStatLabel}</Text>
        </View>
        <View style={{ paddingHorizontal: 14, paddingVertical: 10 }}>
          <Text style={[s.small, { fontWeight: 600, color: BLACK, marginBottom: 6 }]}>{c.connectivityHeading}</Text>
          {c.connectivityBody.split('\n\n').map((para, i) => (
            <Text key={i} style={[s.small, { color: '#555', lineHeight: 1.65, marginBottom: 6 }]}>{para}</Text>
          ))}
        </View>
      </View>

      <SectionDivider />
      {c.sharedTruth.split('\n\n').map((para, i) => (
        <Text key={i} style={[s.body, s.gap12]}>{para}</Text>
      ))}
    </Page>
  );
}

// ─── Scorecard ────────────────────────────────────────────────────────────────

function ScorecardPage({ cat, mode, maturity, lang }: {
  cat: Category; mode: Mode; maturity: MaturityKey; lang: Lang;
}) {
  const scorecard = getScorecard(maturity);
  const gapText = getGapSummary(maturity, cat, mode, lang);

  return (
    <Page size="A4" style={s.page}>
      <PageNum n={5} />
      <Text style={s.sectionLabel}>{lang === 'en' ? '5. Your Assessment Scorecard' : '5. Su Cuadro de Evaluación'}</Text>
      <Text style={[s.h2, s.gap12]}>{lang === 'en' ? 'Today vs. good' : 'Hoy vs. bueno'}</Text>

      <View style={s.tableHeader}>
        <Text style={[s.small, { flex: 8, fontWeight: 600, color: MID }]}>{lang === 'en' ? 'Dimension' : 'Dimensión'}</Text>
        <Text style={[s.small, { flex: 3, textAlign: 'right', fontWeight: 600, color: MID }]}>{lang === 'en' ? 'Today' : 'Hoy'}</Text>
        <Text style={[s.small, { flex: 3, textAlign: 'right', fontWeight: 600, color: MID }]}>{lang === 'en' ? 'With Suply' : 'Con Suply'}</Text>
      </View>

      {scorecard.map((dim, i) => (
        <View key={dim.key} style={[s.tableRow, { backgroundColor: i % 2 === 0 ? WHITE : '#FAFAF8' }]}>
          <View style={{ flex: 8 }}>
            <Text style={[s.small, { fontWeight: 600, color: BLACK, marginBottom: 2 }]}>{dim.label[lang]}</Text>
            <Text style={s.micro}>{dim.failExplain[maturity][lang]}</Text>
          </View>
          <View style={{ flex: 3, alignItems: 'flex-end', justifyContent: 'center' }}>
            <ScoreText score={dim.score} lang={lang} />
          </View>
          <View style={{ flex: 3, alignItems: 'flex-end', justifyContent: 'center' }}>
            <Text style={[s.small, { color: ACCENT, fontWeight: 600 }]}>{lang === 'en' ? 'Meets good' : 'Cumple'}</Text>
          </View>
        </View>
      ))}

      <SectionDivider />
      <View wrap={false} style={s.cardDark}>
        <Text style={[s.small, { color: '#AAA', marginBottom: 8, fontWeight: 600 }]}>
          {lang === 'en' ? 'The honest summary' : 'El resumen honesto'}
        </Text>
        <Text style={[s.body, { color: '#DDD' }]}>{gapText}</Text>
      </View>
    </Page>
  );
}

// ─── Features & Benefits ──────────────────────────────────────────────────────

function FeaturesPage({ lang }: { lang: Lang }) {
  const capabilities = COPY[lang].capabilities;
  const c = COPY[lang].stage7;
  return (
    <Page size="A4" style={s.page}>
      <PageNum n={6} />
      <Text style={s.sectionLabel}>{lang === 'en' ? '6. Features & Benefits' : '6. Características y Beneficios'}</Text>
      <Text style={[s.h2, s.gap8]}>{lang === 'en' ? 'What closes the gap' : 'Qué cierra la brecha'}</Text>
      <Text style={[s.body, s.gap16]}>{c.intro}</Text>

      {capabilities.map((cap) => (
        <View key={cap.id} wrap={false} style={{ marginBottom: 10, borderRadius: 8, border: `1px solid ${BORDER}`, overflow: 'hidden' }}>
          <View style={{ backgroundColor: OFFWHITE, paddingHorizontal: 12, paddingVertical: 7, flexDirection: 'row', gap: 8, alignItems: 'center' }}>
            <Text style={{ fontFamily: 'Helvetica', fontSize: 9, fontWeight: 700, color: '#CCC', width: 14 }}>{cap.id}</Text>
            <View>
              <Text style={[s.small, { fontWeight: 700, color: BLACK }]}>{cap.title}</Text>
              <Text style={s.micro}>{cap.subtitle}</Text>
            </View>
          </View>
          <View style={{ flexDirection: 'row', paddingHorizontal: 12, paddingVertical: 8, gap: 16 }}>
            <View style={{ flex: 1 }}>
              <Text style={[s.micro, { color: MID, fontWeight: 600, marginBottom: 3, textTransform: 'uppercase', letterSpacing: 1 }]}>
                {lang === 'en' ? 'Gap' : 'Brecha'}
              </Text>
              <Text style={[s.small, { color: '#666' }]}>{cap.gap}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[s.micro, { color: ACCENT, fontWeight: 600, marginBottom: 3, textTransform: 'uppercase', letterSpacing: 1 }]}>
                {lang === 'en' ? 'Benefit' : 'Beneficio'}
              </Text>
              <Text style={[s.small, { color: BLACK, fontWeight: 600 }]}>{cap.benefit}</Text>
            </View>
          </View>
        </View>
      ))}

      <View style={s.card}>
        <Text style={[s.body, { fontStyle: 'italic', color: MID }]}>{c.close}</Text>
      </View>
    </Page>
  );
}

// ─── Proof section ────────────────────────────────────────────────────────────

interface ProofCardDef {
  id: string;
  label: { en: string; es: string };
  metric: string | { en: string; es: string };
  metricLabel: { en: string; es: string };
  bullets: { en: string[]; es: string[] };
  bestCategories: CategoryKey[];
  bestModes: ModeKey[];
  bestMaturity: MaturityKey[];
  bestGaps: string[];
}

const PROOF_CARDS: ProofCardDef[] = [
  {
    id: 'c1',
    label: { en: 'BERRIES · PERU › USA', es: 'BERRIES · PERÚ › EE.UU.' },
    metric: { en: '21 to 6 days', es: 'De 21 a 6 días' },
    metricLabel: { en: 'RESOLUTION TIME', es: 'TIEMPO DE RESOLUCIÓN' },
    bullets: {
      en: [
        'Cut claim resolution time from 21 days to 6.',
        'Identified 2 repeat failure points during U.S. port dwell and inland transfer.',
        'Reduced repeat temperature excursions on the same lanes by ~40%.',
      ],
      es: [
        'Redujo el tiempo de resolución de reclamaciones de 21 a 6 días.',
        'Identificó 2 puntos de fallo recurrentes durante la espera en puerto estadounidense y el transporte interior.',
        'Redujo las excursiones de temperatura repetidas en las mismas rutas en ~40%.',
      ],
    },
    bestCategories: ['berries', 'produce', 'shellfish', 'seafood'],
    bestModes: ['ocean', 'multimodal'],
    bestMaturity: ['loggers'],
    bestGaps: ['settlement', 'timeliness'],
  },
  {
    id: 'c2',
    label: { en: 'SHELLFISH · ECUADOR › ASIA', es: 'CRUSTÁCEOS · ECUADOR › ASIA' },
    metric: '–50%',
    metricLabel: { en: 'REJECTED CLAIMS', es: 'RECLAMACIONES RECHAZADAS' },
    bullets: {
      en: [
        'Eliminated "unknown cause" in over 70% of disputes.',
        'Reconstructed full journeys across ocean and inland legs.',
        'Reduced rejected claims by over 50% with clear evidence of where conditions shifted.',
      ],
      es: [
        'Eliminó "causa desconocida" en más del 70% de las disputas.',
        'Reconstruyó trayectos completos en tramos marítimos y terrestres.',
        'Redujo las reclamaciones rechazadas en más del 50% con evidencia clara de dónde cambiaron las condiciones.',
      ],
    },
    bestCategories: ['shellfish', 'seafood', 'proteins'],
    bestModes: ['ocean', 'air', 'multimodal'],
    bestMaturity: ['loggers', 'none'],
    bestGaps: ['explanation', 'settlement', 'responsibility'],
  },
  {
    id: 'c3',
    label: { en: 'PRODUCE · CHILE › EUROPE / ASIA', es: 'FRUTAS · CHILE › EUROPA / ASIA' },
    metric: '–35%',
    metricLabel: { en: 'LOSS FREQUENCY', es: 'FRECUENCIA DE PÉRDIDAS' },
    bullets: {
      en: [
        'Mapped temperature and dwell patterns across 30+ shipments.',
        'Identified 3 consistent breakpoints across long-haul routes.',
        'Reduced loss frequency on repeat lanes by ~35%.',
      ],
      es: [
        'Mapeó patrones de temperatura y espera en más de 30 envíos.',
        'Identificó 3 puntos de ruptura consistentes en rutas de largo recorrido.',
        'Redujo la frecuencia de pérdidas en rutas repetidas en ~35%.',
      ],
    },
    bestCategories: ['produce', 'berries', 'flowers', 'wine'],
    bestModes: ['ocean', 'multimodal'],
    bestMaturity: ['loggers', 'realtime'],
    bestGaps: ['density', 'location'],
  },
  {
    id: 'c4',
    label: { en: 'AVOCADOS · IMPORTER, UK', es: 'AGUACATES · IMPORTADOR, RU' },
    metric: { en: 'Weeks to days', es: 'De semanas a días' },
    metricLabel: { en: 'DISPUTE RESOLVED', es: 'DISPUTA RESUELTA' },
    bullets: {
      en: [
        'Cut dispute cycles from weeks to days.',
        'Shifted from supplier-reported data to independent shipment records.',
        'Protected margin on high-value shipments previously written off.',
      ],
      es: [
        'Redujo los ciclos de disputas de semanas a días.',
        'Pasó de datos reportados por el proveedor a registros de envío independientes.',
        'Protegió el margen en envíos de alto valor anteriormente dados por perdidos.',
      ],
    },
    bestCategories: ['produce', 'berries', 'seafood', 'shellfish'],
    bestModes: ['ocean', 'air', 'multimodal', 'road'],
    bestMaturity: ['none', 'loggers'],
    bestGaps: ['responsibility', 'truth', 'settlement'],
  },
  {
    id: 'c5',
    label: { en: 'WINE · CHILE / ARGENTINA › UK / EUROPE', es: 'VINO · CHILE / ARGENTINA › RU / EUROPA' },
    metric: '–28%',
    metricLabel: { en: 'HEAT DAMAGE CLAIMS', es: 'RECLAMACIONES POR CALOR' },
    bullets: {
      en: [
        'Located heat exposure during port dwell at origin and transhipment, not in-transit.',
        'Pinned 4 consistent excursion events to specific port windows across repeat lanes.',
        'Reduced heat damage claim frequency by ~28% after rerouting dwell-heavy transhipments.',
      ],
      es: [
        'Localizó la exposición al calor durante la espera en puerto de origen y transbordo, no en tránsito.',
        'Identificó 4 excursiones consistentes en ventanas de puerto específicas en rutas repetidas.',
        'Redujo la frecuencia de reclamaciones por calor en ~28% al evitar transbordos con mucha espera.',
      ],
    },
    bestCategories: ['wine', 'coffee'],
    bestModes: ['ocean', 'multimodal'],
    bestMaturity: ['loggers', 'realtime', 'mixed'],
    bestGaps: ['location', 'explanation', 'density'],
  },
  {
    id: 'c6',
    label: { en: 'PHARMA · EUROPE › MIDDLE EAST / ASIA', es: 'FARMACIA · EUROPA › ORIENTE MEDIO / ASIA' },
    metric: '–90%',
    metricLabel: { en: 'QUARANTINE WRITE-OFFS', es: 'BAJAS POR CUARENTENA' },
    bullets: {
      en: [
        'Eliminated undiagnosed excursions during tarmac dwell at hub airports.',
        'Produced shipment-level evidence for every excursion claim against the carrier.',
        'Reduced regulatory quarantine write-offs by over 90% with independent excursion records.',
      ],
      es: [
        'Eliminó excursiones no diagnosticadas durante la espera en pista en aeropuertos hub.',
        'Generó evidencia por envío para cada reclamación de excursión contra el transportista.',
        'Redujo las bajas por cuarentena regulatoria en más del 90% con registros independientes de excursión.',
      ],
    },
    bestCategories: ['pharma', 'dairy', 'proteins'],
    bestModes: ['air', 'multimodal'],
    bestMaturity: ['none', 'loggers', 'mixed', 'realtime'],
    bestGaps: ['settlement', 'explanation', 'responsibility', 'timeliness'],
  },
  {
    id: 'c7',
    label: { en: 'FLOWERS · COLOMBIA › USA / EUROPE', es: 'FLORES · COLOMBIA › EE.UU. / EUROPA' },
    metric: { en: '3 days to 1', es: 'De 3 días a 1' },
    metricLabel: { en: 'CLAIM RESOLUTION', es: 'RESOLUCIÓN DE RECLAMACIÓN' },
    bullets: {
      en: [
        'Pinpointed tarmac dwell at Miami as the primary vase-life loss event.',
        'Produced minute-level temperature records covering ground-to-gate exposure.',
        'Cut claim resolution from 3 days to under 24 hours with timestamped excursion evidence.',
      ],
      es: [
        'Localizó la espera en pista en Miami como el principal evento de pérdida de vida en florero.',
        'Generó registros de temperatura minuto a minuto cubriendo la exposición de tierra a puerta.',
        'Redujo la resolución de reclamaciones de 3 días a menos de 24 horas con evidencia de excursión con marca de tiempo.',
      ],
    },
    bestCategories: ['flowers', 'berries', 'produce'],
    bestModes: ['air', 'multimodal'],
    bestMaturity: ['none', 'loggers'],
    bestGaps: ['timeliness', 'explanation', 'location'],
  },
  {
    id: 'c8',
    label: { en: 'COFFEE · COLOMBIA › EUROPE', es: 'CAFÉ · COLOMBIA › EUROPA' },
    metric: '–42%',
    metricLabel: { en: 'MOISTURE DAMAGE', es: 'DAÑO POR HUMEDAD' },
    bullets: {
      en: [
        'Mapped humidity and condensation events across 20+ long-haul ocean containers.',
        'Identified transhipment port dwell as the primary condensation trigger.',
        'Reduced moisture-related downgrades by ~42% through targeted container pre-treatment.',
      ],
      es: [
        'Mapeó eventos de humedad y condensación en más de 20 contenedores de largo recorrido.',
        'Identificó la espera en puerto de transbordo como el principal desencadenante de condensación.',
        'Redujo las degradaciones por humedad en ~42% con tratamiento preventivo de contenedores.',
      ],
    },
    bestCategories: ['coffee', 'wine', 'produce'],
    bestModes: ['ocean', 'multimodal'],
    bestMaturity: ['none', 'loggers'],
    bestGaps: ['density', 'location', 'explanation'],
  },
  {
    id: 'c9',
    label: { en: 'PROTEINS · BRAZIL › MIDDLE EAST / ASIA', es: 'PROTEÍNAS · BRASIL › ORIENTE MEDIO / ASIA' },
    metric: '–60%',
    metricLabel: { en: 'COLD CHAIN DISPUTES', es: 'DISPUTAS DE CADENA FRÍA' },
    bullets: {
      en: [
        'Reconstructed the custody chain across 5-leg multimodal journeys.',
        'Named the responsible party in 8 of 10 contested temperature excursions.',
        'Reduced cold chain disputes by 60% through independent journey records.',
      ],
      es: [
        'Reconstruyó la cadena de custodia en trayectos multimodales de 5 tramos.',
        'Identificó al responsable en 8 de 10 excursiones de temperatura disputadas.',
        'Redujo las disputas de cadena fría en un 60% mediante registros de trayecto independientes.',
      ],
    },
    bestCategories: ['proteins', 'dairy', 'seafood', 'pharma'],
    bestModes: ['ocean', 'road', 'multimodal'],
    bestMaturity: ['none', 'loggers'],
    bestGaps: ['responsibility', 'settlement', 'truth'],
  },
  {
    id: 'c10',
    label: { en: 'DAIRY · IRELAND › MIDDLE EAST', es: 'LÁCTEOS · IRLANDA › ORIENTE MEDIO' },
    metric: '–45%',
    metricLabel: { en: 'SHELF-LIFE REJECTIONS', es: 'RECHAZOS POR VIDA ÚTIL' },
    bullets: {
      en: [
        'Located cold-chain breaks at multimodal handoff points, not in reefer transit.',
        'Produced evidence linking 6 of 9 buyer rejections to specific handling windows.',
        'Reduced shelf-life rejection rate by ~45% after carrier corrected dwell handling.',
      ],
      es: [
        'Identificó interrupciones de cadena fría en puntos de entrega multimodal, no en tránsito en reefer.',
        'Generó evidencia vinculando 6 de 9 rechazos del comprador a ventanas de manipulación específicas.',
        'Redujo la tasa de rechazo por vida útil en ~45% tras la corrección del manejo de espera por el transportista.',
      ],
    },
    bestCategories: ['dairy', 'proteins', 'pharma'],
    bestModes: ['ocean', 'air', 'road', 'multimodal'],
    bestMaturity: ['loggers', 'none'],
    bestGaps: ['location', 'responsibility', 'settlement'],
  },
];

function selectProofCards(cat: Category, mode: Mode, maturity: MaturityKey): ProofCardDef[] {
  const scoreCard = (card: ProofCardDef): number => {
    let score = 0;
    if (card.bestCategories.includes(cat.key as CategoryKey)) score += 4;
    if (card.bestModes.includes(mode.key as ModeKey)) score += 3;
    if (card.bestMaturity.includes(maturity)) score += 2;
    return score;
  };
  return [...PROOF_CARDS]
    .sort((a, b) => scoreCard(b) - scoreCard(a))
    .slice(0, 3);
}

function relevanceLine(cat: Category, mode: Mode, lang: Lang): string {
  if (lang === 'en') {
    return `These are real outcomes from ${cat.label.en.toLowerCase()} and comparable ${mode.label.en.toLowerCase()} operations, on lanes and failure points like the ones in your assessment.`;
  }
  return `Estos son resultados reales de operaciones de ${cat.label.es.toLowerCase()} y operaciones ${mode.label.es.toLowerCase()} comparables, en rutas y puntos de fallo como los identificados en su evaluación.`;
}

// ─── Optional add-ons ─────────────────────────────────────────────────────────

/** The optional products that run on the same shipment data: carrier performance, claims assist, freight invoice audit. No price. */
function AddonsPage({ mode, lang }: { mode: Mode; lang: Lang }) {
  const c = COPY[lang].addons;
  const charges = c.charges[mode.key] ?? c.charges.ocean;
  const flow = [c.flow0, c.flow1, c.flow2];
  return (
    <Page size="A4" style={s.page}>
      <PageNum n={7} />
      <Text style={s.sectionLabel}>{c.sectionLabel}</Text>
      <Text style={[s.h2, s.gap8]}>{c.title}</Text>
      <Text style={[s.body, s.gap16]}>{c.intro}</Text>

      <View style={{ flexDirection: 'row', alignItems: 'stretch', marginBottom: 18 }}>
        {flow.map((step, i) => (
          <React.Fragment key={step}>
            <View style={{ flex: 1, justifyContent: 'center', backgroundColor: i === 2 ? BLACK : OFFWHITE, borderRadius: 6, paddingHorizontal: 10, paddingVertical: 9 }}>
              <Text style={{ fontFamily: 'Helvetica-Bold', fontSize: 8.5, color: i === 2 ? WHITE : BLACK, textAlign: 'center', lineHeight: 1.35 }}>{step}</Text>
            </View>
            {i < flow.length - 1 && <Text style={{ fontFamily: 'Helvetica-Bold', fontSize: 16, color: MID, marginHorizontal: 6, alignSelf: 'center' }}>›</Text>}
          </React.Fragment>
        ))}
      </View>

      {c.products.map((p) => (
        <View key={p.id} wrap={false} style={{ marginBottom: 10, borderRadius: 8, border: `1px solid ${BORDER}`, overflow: 'hidden' }}>
          <View style={{ backgroundColor: OFFWHITE, paddingHorizontal: 12, paddingVertical: 8, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={[s.small, { fontFamily: 'Helvetica-Bold', color: BLACK, fontSize: 10 }]}>{p.title}</Text>
            <Text style={{ fontFamily: 'Helvetica-Bold', fontSize: 7, color: ACCENT, letterSpacing: 1, textTransform: 'uppercase', border: `1px solid ${ACCENT}`, borderRadius: 100, paddingHorizontal: 7, paddingVertical: 2 }}>
              {c.optional}
            </Text>
          </View>
          <View style={{ flexDirection: 'row', paddingHorizontal: 12, paddingVertical: 9, gap: 16 }}>
            <View style={{ flex: 1.6 }}>
              <Text style={[s.micro, { color: MID, fontWeight: 600, marginBottom: 3, textTransform: 'uppercase', letterSpacing: 1 }]}>{c.doesLabel}</Text>
              <Text style={[s.small, { color: '#555' }]}>{p.does.replace('{charges}', charges)}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[s.micro, { color: ACCENT, fontWeight: 600, marginBottom: 3, textTransform: 'uppercase', letterSpacing: 1 }]}>{c.getsLabel}</Text>
              <Text style={[s.small, { color: BLACK, fontWeight: 600 }]}>{p.gets}</Text>
            </View>
          </View>
        </View>
      ))}

      <View style={[s.cardDark, { marginTop: 6 }]}>
        <Text style={{ fontFamily: 'Helvetica-Bold', fontSize: 12, color: WHITE, textTransform: 'uppercase', lineHeight: 1.3, marginBottom: 6 }}>{c.closeTitle}</Text>
        <Text style={[s.small, { color: '#DDD' }]}>{c.closeBody}</Text>
      </View>
    </Page>
  );
}

function ProofPage({ cat, mode, maturity, lang }: { cat: Category; mode: Mode; maturity: MaturityKey; lang: Lang }) {
  const cards = selectProofCards(cat, mode, maturity);

  return (
    <Page size="A4" style={s.page}>
      <PageNum n={8} />
      <Text style={s.sectionLabel}>{lang === 'en' ? '8. Proof' : '8. Resultados Reales'}</Text>
      <Text style={[s.h2, s.gap8]}>{lang === 'en' ? 'Proof, from operations like yours.' : 'Resultados de operaciones como la suya.'}</Text>
      <Text style={[s.body, { color: MID, marginBottom: 18 }]}>{relevanceLine(cat, mode, lang)}</Text>

      {cards.map((card) => (
        <View key={card.id} wrap={false} style={{ marginBottom: 12, borderRadius: 8, border: `1px solid ${BORDER}`, overflow: 'hidden' }}>
          {/* Label row */}
          <View style={{ backgroundColor: BLACK, paddingHorizontal: 12, paddingVertical: 7 }}>
            <Text style={[s.micro, { color: '#AAA', letterSpacing: 1.2, textTransform: 'uppercase' }]}>{card.label[lang]}</Text>
          </View>
          {/* Metric + bullets */}
          <View style={{ flexDirection: 'row', paddingHorizontal: 12, paddingVertical: 10, gap: 14 }}>
            <View style={{ width: 90, flexShrink: 0, alignItems: 'center', justifyContent: 'center', borderRight: `1px solid ${BORDER}`, paddingRight: 14 }}>
              <Text style={{ fontFamily: 'Helvetica-Bold', fontSize: 18, color: BLACK, textAlign: 'center', lineHeight: 1.1, marginBottom: 3 }}>{typeof card.metric === 'string' ? card.metric : card.metric[lang]}</Text>
              <Text style={[s.micro, { color: ACCENT, fontWeight: 700, letterSpacing: 0.8, textTransform: 'uppercase', textAlign: 'center' }]}>{card.metricLabel[lang]}</Text>
            </View>
            <View style={{ flex: 1 }}>
              {card.bullets[lang].map((b, i) => (
                <Text key={i} style={[s.small, { color: '#444', marginBottom: 4, lineHeight: 1.55 }]}>· {b}</Text>
              ))}
            </View>
          </View>
        </View>
      ))}

      <View style={{ borderTop: `1px solid ${BORDER}`, paddingTop: 12, marginTop: 4 }}>
        <Text style={[s.small, { color: MID, fontStyle: 'italic', lineHeight: 1.65 }]}>
          {lang === 'en'
            ? "We keep our customers' names confidential here out of respect for their commercial privacy. We're happy to share specific names, and introduce you directly, in a conversation."
            : 'Mantenemos los nombres de nuestros clientes confidenciales aquí por respeto a su privacidad comercial. Estamos encantados de compartir nombres específicos y presentarle directamente en una conversación.'
          }
        </Text>
      </View>
    </Page>
  );
}

// ─── Point of contact ─────────────────────────────────────────────────────────

function ContactPage({ lang }: { lang: Lang }) {
  // Drop simon.jpg into /public/ and it will appear here automatically
  const photoUrl = `${window.location.origin}/simonHS.png`;

  return (
    <Page size="A4" style={s.page}>
      <PageNum n={9} />
      <Text style={s.sectionLabel}>{lang === 'en' ? '9. Your Point of Contact' : '9. Su Punto de Contacto'}</Text>
      <Text style={[s.h2, s.gap16]}>{lang === 'en' ? 'Who\'s handling this' : 'Quién gestiona esto'}</Text>

      <View style={{ flexDirection: 'row', gap: 20, marginBottom: 20 }}>
        <Image
          src={photoUrl}
          style={{ width: 90, height: 90, borderRadius: 45, objectFit: 'cover', flexShrink: 0 }}
        />
        <View style={{ flex: 1, justifyContent: 'center' }}>
          <Text style={[s.h3, { marginBottom: 2 }]}>Simon Porter</Text>
          <Text style={[s.small, { color: MID, marginBottom: 8 }]}>
            {lang === 'en' ? 'Co-founder & Account Manager, Suply' : 'Cofundador y Gestor de Cuentas, Suply'}
          </Text>
          <Text style={[s.small, { color: '#444' }]}>simon@suply.ai</Text>
        </View>
      </View>

      <SectionDivider />

      <View style={[s.card, { backgroundColor: BLACK }]}>
        <Text style={[s.body, { color: '#DDD', lineHeight: 1.8 }]}>
          {lang === 'en'
            ? "I'm your point of contact for this assessment and I'm here if you have any questions at this stage.\n\nI'm happy to jump on a call to walk through how Suply can deliver these outcomes rapidly to your organisation, and to talk through how a pilot could be structured so you start seeing value as quickly as possible.\n\nA pilot is a small, focused deployment on your active lanes — real devices, real data, real comparison against your current setup — giving your team a clear, evidenced answer before any wider rollout."
            : "Soy su punto de contacto para esta evaluación y estoy aquí si tiene alguna pregunta en esta etapa.\n\nEstoy disponible para una llamada en la que explicar cómo Suply puede entregar estos resultados rápidamente a su organización, y para hablar sobre cómo estructurar un piloto para que empiece a obtener valor lo antes posible.\n\nUn piloto es un despliegue pequeño y enfocado en sus rutas activas — dispositivos reales, datos reales, comparación real con su configuración actual — que le da a su equipo una respuesta clara y fundamentada antes de cualquier implantación más amplia."
          }
        </Text>
      </View>

      <SectionDivider />

      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={[s.card, { flex: 1, marginBottom: 0 }]}>
          <Text style={[s.small, { fontWeight: 700, color: BLACK, marginBottom: 4 }]}>
            {lang === 'en' ? 'Book a call' : 'Reservar una llamada'}
          </Text>
          <Text style={[s.small, { color: MID }]}>cal.com/suply/30min</Text>
        </View>
        <View style={[s.card, { flex: 1, marginBottom: 0 }]}>
          <Text style={[s.small, { fontWeight: 700, color: BLACK, marginBottom: 4 }]}>
            {lang === 'en' ? 'Email Simon directly' : 'Escribir directamente a Simon'}
          </Text>
          <Text style={[s.small, { color: MID }]}>simon@suply.ai</Text>
        </View>
      </View>
    </Page>
  );
}

// ─── Next steps ───────────────────────────────────────────────────────────────

function NextStepsPage({ lang }: { lang: Lang }) {
  const pilotDeliverables: { en: string; es: string }[] = [
    { en: 'Independent condition records on your active lanes', es: 'Registros de condición independientes en sus rutas activas' },
    { en: 'Excursions mapped to specific journey legs and milestones', es: 'Excursiones mapeadas a tramos y hitos específicos del trayecto' },
    { en: 'Named responsibility for each temperature or humidity event', es: 'Responsabilidad identificada para cada evento de temperatura o humedad' },
    { en: 'Evidence ready for carrier claims and customer or supplier disputes', es: 'Evidencia lista para reclamaciones al transportista y disputas con clientes o proveedores' },
    { en: 'A shared, multilingual record both sides can read and accept', es: 'Un registro compartido y multilingüe que ambas partes pueden leer y aceptar' },
    { en: 'A clear, evidenced answer for your leadership team before any wider rollout', es: 'Una respuesta clara y fundamentada para su equipo directivo antes de cualquier implantación más amplia' },
  ];

  return (
    <Page size="A4" style={s.page}>
      <PageNum n={10} />
      <Text style={s.sectionLabel}>{lang === 'en' ? '10. What Happens Next' : '10. Qué Hacer Ahora'}</Text>
      <Text style={[s.h2, s.gap12]}>{lang === 'en' ? 'Start with a pilot' : 'Empezar con un piloto'}</Text>

      <View style={[s.card, { backgroundColor: BLACK }, s.gap20]}>
        <Text style={[s.body, { color: '#DDD' }]}>
          {lang === 'en'
            ? 'The fastest way to close the gaps this assessment found is a pilot — a small, focused deployment on your active lanes that demonstrates what Suply adds to your specific operations. A pilot gives you real data, a real comparison, and a clear answer for your leadership team.'
            : 'La forma más rápida de cerrar las brechas encontradas en esta evaluación es un piloto — un despliegue pequeño y enfocado en sus rutas activas que demuestra lo que Suply añade a sus operaciones específicas. Un piloto le da datos reales, una comparación real y una respuesta clara para su equipo directivo.'
          }
        </Text>
        <View style={{ borderTop: `1px solid #333`, paddingTop: 12, gap: 6 }}>
          <Text style={[s.small, { color: '#AAA' }]}>
            {lang === 'en' ? 'Contact:' : 'Contacto:'} simon@suply.ai
          </Text>
          <Text style={[s.small, { color: '#AAA' }]}>
            {lang === 'en' ? 'Share this assessment:' : 'Compartir esta evaluación:'} suply.ai/assessment
          </Text>
          <Text style={[s.small, { color: '#AAA' }]}>
            {lang === 'en' ? 'Estimate your savings:' : 'Estime sus ahorros:'} suply.ai/calculator
          </Text>
        </View>
      </View>

      <SectionDivider />
      <Text style={[s.h3, { marginBottom: 10 }]}>{lang === 'en' ? 'What a pilot delivers' : 'Qué entrega un piloto'}</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 }}>
        {pilotDeliverables.map((item, i) => (
          <View key={i} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8, width: '47%', backgroundColor: OFFWHITE, borderRadius: 6, padding: 10 }}>
            <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: ACCENT, marginTop: 4 }} />
            <Text style={[s.small, { flex: 1, color: BLACK, lineHeight: 1.55 }]}>{lang === 'en' ? item.en : item.es}</Text>
          </View>
        ))}
      </View>

      <SectionDivider />
      <Text style={[s.h3, s.gap8]}>{lang === 'en' ? 'About Suply' : 'Sobre Suply'}</Text>
      <Text style={[s.body, s.gap20]}>
        {lang === 'en'
          ? `Suply builds the truth layer for condition-critical trade. We started where the pain is sharpest — exporters watching loads arrive damaged with no way to say what happened — and built a system that answers five questions on every shipment: what, why, where, who's responsible, and who gets paid. We did it by inverting the model: the right real-time device on every shipment, chosen for the use case at the lowest cost, feeding an intelligence layer that does the heavy lifting.`
          : `Suply construye la capa de verdad para el comercio crítico por condición. Empezamos donde el dolor es más agudo — exportadores viendo cómo las cargas llegan dañadas sin poder decir qué ocurrió — y construimos un sistema que responde cinco preguntas en cada envío: qué, por qué, dónde, quién es responsable y quién cobra. Lo hicimos invirtiendo el modelo: el dispositivo en tiempo real adecuado en cada envío, elegido según el caso de uso y al menor costo, alimentando una capa de inteligencia que hace el trabajo pesado.`
        }
      </Text>

      <View style={{ borderTop: `1px solid ${BORDER}`, paddingTop: 16, gap: 4 }}>
        <Text style={s.micro}>© {new Date().getFullYear()} Suply Ltd · London / New York</Text>
        <Text style={s.micro}>simon@suply.ai · suply.ai · suply.ai/assessment</Text>
      </View>
    </Page>
  );
}

// ─── Full document ────────────────────────────────────────────────────────────

interface PDFProps {
  sel: Selections;
  cat: Category;
  mode: Mode;
  lang: Lang;
}

export function AssessmentPDFDocument({ sel, cat, mode, lang }: PDFProps) {
  return (
    <Document
      title={`Suply Cold Chain Assessment — ${cat.label[lang]} · ${mode.label[lang]}`}
      author="Suply Ltd"
      subject="Cold Chain Assessment Report"
    >
      <CoverPage
        cat={cat} mode={mode} maturity={sel.maturity!}
        origin={placeLabel(sel.originRegion, lang)} dest={placeLabel(sel.destMarket, lang)} name={sel.name} companyName={sel.companyName} lang={lang}
      />
      <ExecSummaryPage
        cat={cat} mode={mode} maturity={sel.maturity!}
        origin={placeLabel(sel.originRegion, lang)} dest={placeLabel(sel.destMarket, lang)} lang={lang}
      />
      <CurrentStatePage cat={cat} mode={mode} maturity={sel.maturity!} lang={lang} />
      <ContrastPage cat={cat} mode={mode} maturity={sel.maturity!} lang={lang} />
      <WhatGoodPage lang={lang} />
      <ScorecardPage cat={cat} mode={mode} maturity={sel.maturity!} lang={lang} />
      <FeaturesPage lang={lang} />
      <AddonsPage mode={mode} lang={lang} />
      <ProofPage cat={cat} mode={mode} maturity={sel.maturity!} lang={lang} />
      <ContactPage lang={lang} />
      <NextStepsPage lang={lang} />
    </Document>
  );
}

// ─── Download trigger ─────────────────────────────────────────────────────────

export async function generateAndDownloadPDF(sel: Selections, cat: Category, mode: Mode, lang: Lang): Promise<void> {
  const doc = <AssessmentPDFDocument sel={sel} cat={cat} mode={mode} lang={lang} />;
  const blob = await pdf(doc).toBlob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `suply-assessment-${cat.key}-${mode.key}-${new Date().toISOString().slice(0,10)}.pdf`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
