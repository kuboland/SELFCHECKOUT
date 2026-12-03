import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  BellRing,
  ShieldCheck,
  ShoppingBag,
  ArrowLeft,
  ScanBarcode,
  LayoutGrid,
  Scale,
  Receipt,
  CreditCard,
  TicketPercent,
  Wifi,
  Smartphone,
  CheckCircle2,
  LogOut,
  Trash2,
  BadgeCheck,
  RotateCcw,
  Check,
  Info,
  AlertTriangle,
  Hash,
  Download,
  Upload,
  Search,
  Volume2,
  VolumeX,
  Printer,
  PauseCircle,
  PlayCircle,
  Activity,
  Award,
  Plus,
  Minus,
  X,
  Lock
} from 'lucide-react';

// ============================================================================
// STAŁE KONFIGURACYJNE, SŁOWNIKI JĘZYKOWE I BAZA PRODUKTÓW
// ============================================================================
const LANE_NUMBER = 'Kasa 04';
const STAFF_PIN = '1234';
const STAFF_BADGE_ID = 'AS-042 (Anna K.)';
const WEIGHT_TOLERANCE_GRAMS = 6;

const LS_KEYS = {
  PRODUCTS: 'qshop_pos_products_v3',
  CATEGORIES: 'qshop_pos_categories_v3',
  SETTINGS: 'qshop_pos_settings_v3'
};

const formatPrice = (val) => `${Number(val || 0).toFixed(2).replace('.', ',')} zł`;

const I18N = {
  pl: {
    speechLang: 'pl-PL',
    welcomePrefix: 'Witamy w',
    welcomeCta: 'Dotknij, aby rozpocząć',
    welcomeSub: 'Lub zeskanuj pierwszy produkt bezpośrednio czytnikiem',
    helpBtn: 'Wezwij obsługę / Pomoc',
    receiptTitle: 'Twój paragon',
    itemsLabel: 'Liczba produktów',
    totalDue: 'SUMA DO ZAPŁATY',
    savingsLabel: 'Naliczony rabat / Clubcard',
    clubcardBtn: 'Karta Clubcard',
    clubcardActive: 'Clubcard aktywna (-5%)',
    payNowBtn: 'Zapłać teraz',
    searchNoBarcodeBtn: 'Wyszukaj produkt bez kodu',
    ownBagBtn: 'Mam własną torbę',
    stepScanNext: 'Zeskanuj kolejny produkt lub wybierz artykuł bez kodu',
    stepBagging: 'Odłóż produkt do strefy pakowania',
    lockAgeTitle: 'Wymagana weryfikacja wieku (18+)',
    lockAgeDesc: 'Produkt z ograniczeniem wiekowym. Proszę czekać na podejście asystenta sklepu.',
    lockWeightTitle: 'Niezgodność wagi w strefie pakowania',
    lockWeightDesc: 'Wykryto nieprawidłową wagę w strefie pakowania. Proszę poczekać na asystenta.',
    lockHelpTitle: 'Wezwano obsługę sklepu',
    lockHelpDesc: 'Asystent został powiadomiony i za chwilę podejdzie do stanowiska.',
    lockUnknownBarcodeTitle: 'Nieznany kod kreskowy produktu',
    lockUnknownBarcodeDesc: 'Zeskanowany kod nie znajduje się w bazie kasy. Proszę poczekać na podejście asystenta sklepu.',
    ttsWelcome: (store) => `Witamy w ${store}. Dotknij ekranu lub zeskanuj pierwszy produkt.`,
    ttsAdded: (name) => `${name}. Odłóż produkt do strefy pakowania.`,
    ttsAge: 'Wymagana weryfikacja wieku. Proszę czekać na asystenta.',
    ttsWeightErr: 'Niezgodność wagi w strefie pakowania. Proszę czekać na asystenta.',
    ttsHelp: 'Wezwano obsługę. Proszę czekać na podejście pracownika.',
    ttsUnknownBarcode: 'Nieznany kod kreskowy. Proszę poczekać na podejście asystenta sklepu.',
    ttsSuccess: 'Płatność przyjęta. Dziękujemy za zakupy i zapraszamy ponownie.'
  },
  en: {
    speechLang: 'en-US',
    welcomePrefix: 'Welcome to',
    welcomeCta: 'Touch to start',
    welcomeSub: 'Or scan your first item directly with the scanner',
    helpBtn: 'Call Attendant / Help',
    receiptTitle: 'Your Receipt',
    itemsLabel: 'Items count',
    totalDue: 'TOTAL TO PAY',
    savingsLabel: 'Discount / Clubcard',
    clubcardBtn: 'Clubcard',
    clubcardActive: 'Clubcard active (-5%)',
    payNowBtn: 'Pay now',
    searchNoBarcodeBtn: 'Search item without barcode',
    ownBagBtn: 'I have my own bag',
    stepScanNext: 'Scan next item or choose an item without barcode',
    stepBagging: 'Place item in the bagging area',
    lockAgeTitle: 'Age Verification Required (18+)',
    lockAgeDesc: 'Age-restricted item added. Please wait for a store attendant.',
    lockWeightTitle: 'Unexpected Weight in Bagging Area',
    lockWeightDesc: 'Weight mismatch detected in bagging area. Please wait for assistance.',
    lockHelpTitle: 'Store Assistance Called',
    lockHelpDesc: 'An attendant has been notified and will assist you shortly.',
    lockUnknownBarcodeTitle: 'Unrecognized Item Barcode',
    lockUnknownBarcodeDesc: 'The scanned barcode is not in the system. Please wait for a store attendant.',
    ttsWelcome: (store) => `Welcome to ${store}. Touch the screen or scan your first item.`,
    ttsAdded: (name) => `${name}. Please place item in the bagging area.`,
    ttsAge: 'Age verification required. Please wait for assistance.',
    ttsWeightErr: 'Weight mismatch in the bagging area. Please wait for assistance.',
    ttsHelp: 'Assistance has been called. Please wait for a store attendant.',
    ttsUnknownBarcode: 'Unrecognized barcode. Please wait for a store attendant.',
    ttsSuccess: 'Payment approved. Thank you for shopping with us.'
  },
  de: {
    speechLang: 'de-DE',
    welcomePrefix: 'Willkommen bei',
    welcomeCta: 'Berühren zum Starten',
    welcomeSub: 'Oder scannen Sie direkt Ihren ersten Artikel',
    helpBtn: 'Hilfe rufen',
    receiptTitle: 'Ihr Kassenbon',
    itemsLabel: 'Artikelanzahl',
    totalDue: 'ZU ZAHLEN',
    savingsLabel: 'Rabatt / Clubcard',
    clubcardBtn: 'Clubcard',
    clubcardActive: 'Clubcard aktiv (-5%)',
    payNowBtn: 'Jetzt bezahlen',
    searchNoBarcodeBtn: 'Artikel ohne Barcode suchen',
    ownBagBtn: 'Ich habe eine eigene Tasche',
    stepScanNext: 'Nächsten Artikel scannen oder ohne Code suchen',
    stepBagging: 'Artikel in die Packzone legen',
    lockAgeTitle: 'Altersprüfung erforderlich (18+)',
    lockAgeDesc: 'Altersbeschränkter Artikel. Bitte warten Sie auf einen Mitarbeiter.',
    lockWeightTitle: 'Gewichtsabweichung in der Packzone',
    lockWeightDesc: 'Unerwartetes Gewicht in der Packzone. Bitte warten Sie auf Hilfe.',
    lockHelpTitle: 'Mitarbeiter wurde gerufen',
    lockHelpDesc: 'Ein Mitarbeiter wurde benachrichtigt und kommt gleich zu Ihnen.',
    lockUnknownBarcodeTitle: 'Unbekannter Artikel-Barcode',
    lockUnknownBarcodeDesc: 'Der gescannte Code ist nicht im System hinterlegt. Bitte warten Sie auf einen Mitarbeiter.',
    ttsWelcome: (store) => `Willkommen bei ${store}. Bitte berühren Sie den Bildschirm oder scannen Sie einen Artikel.`,
    ttsAdded: (name) => `${name}. Bitte legen Sie den Artikel in die Packzone.`,
    ttsAge: 'Altersprüfung erforderlich. Bitte warten Sie auf einen Mitarbeiter.',
    ttsWeightErr: 'Gewichtsabweichung in der Packzone. Bitte warten Sie auf Hilfe.',
    ttsHelp: 'Hilfe wurde gerufen. Ein Mitarbeiter kommt gleich zu Ihnen.',
    ttsUnknownBarcode: 'Unbekannter Barcode. Bitte warten Sie auf einen Mitarbeiter.',
    ttsSuccess: 'Zahlung genehmigt. Vielen Dank für Ihren Einkauf.'
  }
};

const INITIAL_CATEGORIES = [
  { id: 'all', icon: '🛒', names: { pl: 'Wszystkie', en: 'All', de: 'Alle' } },
  { id: 'produce', icon: '🍎', names: { pl: 'Owoce i warzywa', en: 'Fruits & Veg', de: 'Obst & Gemüse' } },
  { id: 'bakery', icon: '🥐', names: { pl: 'Pieczywo', en: 'Bakery', de: 'Backwaren' } },
  { id: 'bulk', icon: '🥜', names: { pl: 'Produkty luzem', en: 'Loose / Bulk', de: 'Lose Ware' } },
  { id: 'dairy', icon: '🥛', names: { pl: 'Nabiał', en: 'Dairy', de: 'Milchprodukte' } },
  { id: 'drinks', icon: '💧', names: { pl: 'Napoje', en: 'Drinks', de: 'Getränke' } },
  { id: 'alcohol', icon: '🍺', names: { pl: 'Alkohol 18+', en: 'Alcohol 18+', de: 'Alkohol 18+' } },
  { id: 'bags', icon: '🛍️', names: { pl: 'Torby', en: 'Bags', de: 'Taschen' } }
];

const INITIAL_PRODUCTS = [
  { id: 'p1', barcode: '101', category: 'produce', price: 6.99, priceType: 'weight', vat: 5, expectedWeight: 0, is18Plus: false, showInBrowser: true, unit: 'kg', icon: '🍌', names: { pl: 'Banany', en: 'Bananas', de: 'Bananen' } },
  { id: 'p2', barcode: '102', category: 'produce', price: 4.49, priceType: 'weight', vat: 5, expectedWeight: 0, is18Plus: false, showInBrowser: true, unit: 'kg', icon: '🍎', names: { pl: 'Jabłka Ligol', en: 'Red Apples', de: 'Rote Äpfel' } },
  { id: 'p3', barcode: '103', category: 'produce', price: 9.80, priceType: 'weight', vat: 5, expectedWeight: 0, is18Plus: false, showInBrowser: true, unit: 'kg', icon: '🍅', names: { pl: 'Pomidory Malinowe', en: 'Tomatoes', de: 'Tomaten' } },
  { id: 'p4', barcode: '104', category: 'produce', price: 5.50, priceType: 'piece', vat: 5, expectedWeight: 180, is18Plus: false, showInBrowser: true, unit: 'szt.', icon: '🥑', names: { pl: 'Awokado Hass', en: 'Hass Avocado', de: 'Hass-Avocado' } },
  { id: 'p5', barcode: '201', category: 'bakery', price: 4.80, priceType: 'piece', vat: 5, expectedWeight: 500, is18Plus: false, showInBrowser: true, unit: 'szt.', icon: '🍞', names: { pl: 'Chleb Wiejski', en: 'Country Bread', de: 'Bauernbrot' } },
  { id: 'p6', barcode: '202', category: 'bakery', price: 1.29, priceType: 'piece', vat: 5, expectedWeight: 60, is18Plus: false, showInBrowser: true, unit: 'szt.', icon: '🥖', names: { pl: 'Bułka Kajzerka', en: 'Kaiser Roll', de: 'Kaiserbrötchen' } },
  { id: 'p7', barcode: '203', category: 'bakery', price: 3.90, priceType: 'piece', vat: 5, expectedWeight: 85, is18Plus: false, showInBrowser: true, unit: 'szt.', icon: '🥐', names: { pl: 'Croissant Maślany', en: 'Butter Croissant', de: 'Buttercroissant' } },
  { id: 'p8', barcode: '301', category: 'bulk', price: 39.90, priceType: 'weight', vat: 5, expectedWeight: 0, is18Plus: false, showInBrowser: true, unit: 'kg', icon: '🥜', names: { pl: 'Orzechy Włoskie luzem', en: 'Loose Walnuts', de: 'Lose Walnüsse' } },
  { id: 'p9', barcode: '302', category: 'bulk', price: 24.50, priceType: 'weight', vat: 23, expectedWeight: 0, is18Plus: false, showInBrowser: true, unit: 'kg', icon: '🍬', names: { pl: 'Cukierki Mieszanka luzem', en: 'Loose Candies', de: 'Lose Bonbons' } },
  { id: 'p10', barcode: '5901002', category: 'dairy', price: 3.99, priceType: 'piece', vat: 5, expectedWeight: 1030, is18Plus: false, showInBrowser: true, unit: 'szt.', icon: '🥛', names: { pl: 'Mleko Świeże 3.2%', en: 'Fresh Milk 3.2%', de: 'Frische Milch' } },
  { id: 'p11', barcode: '5905002', category: 'dairy', price: 7.49, priceType: 'pack', vat: 5, expectedWeight: 200, is18Plus: false, showInBrowser: true, unit: 'opak.', icon: '🧈', names: { pl: 'Masło Ekstra 200g', en: 'Extra Butter', de: 'Markenbutter' } },
  { id: 'p12', barcode: '5901001', category: 'drinks', price: 2.49, priceType: 'piece', vat: 23, expectedWeight: 1540, is18Plus: false, showInBrowser: true, unit: 'szt.', icon: '💧', names: { pl: 'Woda Mineralna 1.5L', en: 'Mineral Water 1.5L', de: 'Mineralwasser 1.5L' } },
  { id: 'p13', barcode: '5904002', category: 'drinks', price: 5.99, priceType: 'piece', vat: 5, expectedWeight: 1050, is18Plus: false, showInBrowser: true, unit: 'szt.', icon: '🍊', names: { pl: 'Sok Pomarańczowy 1L', en: 'Orange Juice 1L', de: 'Orangensaft 1L' } },
  { id: 'p14', barcode: '5908001', category: 'alcohol', price: 4.99, priceType: 'piece', vat: 23, expectedWeight: 530, is18Plus: true, showInBrowser: true, unit: 'szt.', icon: '🍺', names: { pl: 'Piwo Jasne Pełne 0.5L', en: 'Lager Beer 0.5L', de: 'Helles Bier 0.5L' } },
  { id: 'p15', barcode: '5908002', category: 'alcohol', price: 34.99, priceType: 'piece', vat: 23, expectedWeight: 1150, is18Plus: true, showInBrowser: false, unit: 'szt.', icon: '🍷', names: { pl: 'Wino Czerwone Wytrawne', en: 'Dry Red Wine', de: 'Rotwein Trocken' } },
  { id: 'p16', barcode: '901', category: 'bags', price: 0.99, priceType: 'piece', vat: 23, expectedWeight: 25, is18Plus: false, showInBrowser: true, unit: 'szt.', icon: '🛍️', names: { pl: 'Torba Ekologiczna QSHOP', en: 'QSHOP Eco Bag', de: 'QSHOP Einkaufstasche' } }
];

const COUPONS_DB = {
  RABAT10: { code: 'RABAT10', type: 'fixed', value: 10.0, label: '-10,00 zł' },
  PROMO20: { code: 'PROMO20', type: 'percent', value: 20, label: '-20%' },
  WITAMY: { code: 'WITAMY', type: 'fixed', value: 5.0, label: '-5,00 zł' }
};

const SoundFX = {
  ctx: null,
  init() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
  },
  beep(freq = 1850, duration = 0.1, type = 'sine') {
    try {
      this.init();
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
      gain.gain.setValueAtTime(0.12, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + duration + 0.01);
    } catch {}
  },
  successChord() {
    this.beep(1046, 0.11);
    setTimeout(() => this.beep(1318, 0.2), 110);
  },
  errorBeep() {
    this.beep(220, 0.24, 'sawtooth');
  }
};

// ============================================================================
// WEKTOROWE LOGO QSHOP
// ============================================================================
function QShopLogo({ className = 'h-12 w-auto', color = '#0f172a', accentColor = '#EE1C2E', showText = true }) {
  return (
    <svg
      viewBox={showText ? '0 0 260 155' : '55 10 150 92'}
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="QSHOP Logo"
    >
      <path
        d="M72 20H84C87.5 20 90.2 22.4 91 25.8L102.5 72.5C103.3 75.8 106.2 78 109.6 78H166"
        stroke={color}
        strokeWidth="6.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M93 30H174.5C179.4 30 183 34.6 181.9 39.4L174.5 66.2C173.6 69.5 170.6 71.8 167.2 71.8H102.5L93 30Z"
        fill={color}
      />
      <circle cx="109" cy="89" r="7.5" fill={accentColor} />
      <circle cx="163" cy="89" r="7.5" fill={accentColor} />
      {showText && (
        <g fill={color}>
          <path d="M51 113C40.5 113 33 120.5 33 130.5C33 140.5 40.5 148 51 148C54.3 148 57.3 147.2 59.9 145.7L64.8 150.6C66.4 152.2 69 152.2 70.6 150.6C72.2 149 72.2 146.4 70.6 144.8L65.9 140.1C67.9 137.3 69 134 69 130.5C69 120.5 61.5 113 51 113ZM51 121.2C56.6 121.2 60.6 125.1 60.6 130.5C60.6 135.9 56.6 139.8 51 139.8C45.4 139.8 41.4 135.9 41.4 130.5C41.4 125.1 45.4 121.2 51 121.2Z" />
          <path d="M95.5 113C86.2 113 80.5 117.8 80.5 123.8C80.5 130.2 86.2 132.7 94.2 134.2C99.5 135.2 101.8 136.5 101.8 138.8C101.8 141 99.2 142.3 94.8 142.3C89.8 142.3 86.4 140.5 84.1 138.6C82.4 137.2 79.9 137.5 78.6 139.2C77.3 140.9 77.6 143.3 79.3 144.7C82.9 147.6 88.2 149.4 94.8 149.4C104.8 149.4 110.5 144.5 110.5 138.1C110.5 131.5 104.6 128.9 96.5 127.4C91.3 126.4 89.1 125.2 89.1 123.1C89.1 121.1 91.5 119.9 95.5 119.9C99.7 119.9 102.7 121.2 104.7 122.7C106.4 124 108.9 123.7 110.1 122C111.4 120.3 111 117.9 109.3 116.6C106.1 114.2 101.4 113 95.5 113Z" />
          <rect x="121" y="113.5" width="8.2" height="35" rx="4.1" />
          <rect x="145.5" y="113.5" width="8.2" height="35" rx="4.1" />
          <rect x="131.5" y="127" width="11.5" height="7.6" rx="3.8" />
          <path d="M182.5 113C172 113 164.5 120.5 164.5 130.5C164.5 140.5 172 148 182.5 148C193 148 200.5 140.5 200.5 130.5C200.5 120.5 193 113 182.5 113ZM182.5 121.2C188.1 121.2 192.1 125.1 192.1 130.5C192.1 135.9 188.1 139.8 182.5 139.8C176.9 139.8 172.9 135.9 172.9 130.5C172.9 125.1 176.9 121.2 182.5 121.2Z" />
          <rect x="211.5" y="113.5" width="8.2" height="35" rx="4.1" />
          <path d="M222.5 113.5H232.5C240.8 113.5 246.5 118.4 246.5 125.5C246.5 132.6 240.8 137.5 232.5 137.5H222.5V129.8H232C235.8 129.8 238.1 128.1 238.1 125.5C238.1 122.9 235.8 121.2 232 121.2H222.5V113.5Z" />
        </g>
      )}
    </svg>
  );
}

// ============================================================================
// KOMPONENT DOTYKOWEJ KLAWIATURY PIN (AUTORYZACJA ASYSTENTA)
// ============================================================================
function ScreenPinPad({ pinValue, errorText, onDigit, onClear, onSubmit }) {
  return (
    <div>
      <div className="bg-slate-100 border-2 border-slate-300 rounded-2xl p-3.5 mb-3.5 text-center shadow-inner">
        <div className="text-3xl font-mono font-black tracking-[0.5em] text-[#00539F] h-9 flex items-center justify-center">
          {'●'.repeat(pinValue.length) + '•'.repeat(Math.max(0, 4 - pinValue.length))}
        </div>
        <div className="text-xs text-[#EE1C2E] font-extrabold mt-1 h-4">{errorText}</div>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
          <button
            key={digit}
            type="button"
            onClick={() => onDigit(digit)}
            className="py-3.5 rounded-xl bg-white hover:bg-blue-50 active:bg-blue-100 border-2 border-slate-200 hover:border-[#00539F] text-xl font-black text-slate-900 shadow-2xs transition cursor-pointer select-none"
          >
            {digit}
          </button>
        ))}
        <button
          type="button"
          onClick={onClear}
          className="py-3.5 rounded-xl bg-rose-50 hover:bg-rose-100 border-2 border-rose-200 text-[#EE1C2E] font-black text-base transition cursor-pointer select-none"
        >
          C
        </button>
        <button
          type="button"
          onClick={() => onDigit('0')}
          className="py-3.5 rounded-xl bg-white hover:bg-blue-50 active:bg-blue-100 border-2 border-slate-200 hover:border-[#00539F] text-xl font-black text-slate-900 shadow-2xs transition cursor-pointer select-none"
        >
          0
        </button>
        <button
          type="button"
          onClick={onSubmit}
          className="py-3.5 rounded-xl bg-[#007A33] hover:bg-[#006329] text-white font-black flex items-center justify-center shadow-md border-b-2 border-[#004d20] transition cursor-pointer select-none"
        >
          <Check className="w-6 h-6 stroke-[3]" />
        </button>
      </div>
    </div>
  );
}

// ============================================================================
// GŁÓWNA APLIKACJA DWUTRYBOWA POS (TRYB KLIENTA <-> LOKALNY TRYB ASYSTENTA)
// ============================================================================
export default function App() {
  const savedSettings = useMemo(() => {
    try {
      const raw = localStorage.getItem(LS_KEYS.SETTINGS);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }, []);

  const [storeName, setStoreName] = useState(savedSettings?.storeName || 'QSHOP');
  const [language, setLanguage] = useState(savedSettings?.language || 'pl');
  const [voiceEnabled, setVoiceEnabled] = useState(
    savedSettings?.voiceEnabled !== undefined ? savedSettings.voiceEnabled : true
  );
  const [isRegisterClosed, setIsRegisterClosed] = useState(
    savedSettings?.isRegisterClosed !== undefined ? savedSettings.isRegisterClosed : false
  );
  const [weightCheckEnabled, setWeightCheckEnabled] = useState(
    savedSettings?.weightCheckEnabled !== undefined ? savedSettings.weightCheckEnabled : true
  );
  const [products, setProducts] = useState(() => {
    try {
      const raw = localStorage.getItem(LS_KEYS.PRODUCTS);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return INITIAL_PRODUCTS;
  });
  const [categories, setCategories] = useState(() => {
    try {
      const raw = localStorage.getItem(LS_KEYS.CATEGORIES);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return INITIAL_CATEGORIES;
  });

  // Główny tryb pracy: 'customer' | 'assistant'
  const [terminalMode, setTerminalMode] = useState('customer');

  // Ekran klienta: 'welcome' | 'shopping' | 'payment'
  const [customerStage, setCustomerStage] = useState('welcome');
  const [clockText, setClockText] = useState('16:30');

  // Wspólny koszyk i zdarzenia
  const [cart, setCart] = useState([]);
  const [selectedCartUid, setSelectedCartUid] = useState(null);
  const [ageVerified18Plus, setAgeVerified18Plus] = useState(false);
  const [clubcardNumber, setClubcardNumber] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [hasOwnBagDeclared, setHasOwnBagDeclared] = useState(false);
  const [scaleTarredOffset, setScaleTarredOffset] = useState(0);
  const [suspendedTransaction, setSuspendedTransaction] = useState(null);
  const [lastReceiptData, setLastReceiptData] = useState(null);

  // Wspólne blokady stanowiska
  const [helpRequested, setHelpRequested] = useState(false);
  const [weightMismatchLock, setWeightMismatchLock] = useState(null);
  const [unknownBarcodeLock, setUnknownBarcodeLock] = useState(null);

  // Modale klienta
  const [isCatalogOpen, setIsCatalogOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('produce');
  const [catalogSearch, setCatalogSearch] = useState('');
  const [scalingProduct, setScalingProduct] = useState(null);
  const [currentScaleWeight, setCurrentScaleWeight] = useState(0);
  const [scaleReady, setScaleReady] = useState(false);

  const [weightCheckProduct, setWeightCheckProduct] = useState(null);
  const [weightCheckQty, setWeightCheckQty] = useState(1);
  const [weightCheckInput, setWeightCheckInput] = useState('');

  const [isClubcardModalOpen, setIsClubcardModalOpen] = useState(false);
  const [clubcardInput, setClubcardInput] = useState('');

  // Stan płatności klienta
  const [paymentView, setPaymentView] = useState('methods');
  const [termStage, setTermStage] = useState('tap');
  const [termPinInput, setTermPinInput] = useState('');
  const [blikStage, setBlikStage] = useState('input');
  const [blikInput, setBlikInput] = useState('');
  const [blikSecondsLeft, setBlikSecondsLeft] = useState(120);
  const [couponInput, setCouponInput] = useState('');
  const [fiscalCountdown, setFiscalCountdown] = useState(10);

  // Autoryzacja lokalna do Trybu Asystenta
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authPinInput, setAuthPinInput] = useState('');
  const [authPinError, setAuthPinError] = useState('');
  const [closedPinInput, setClosedPinInput] = useState('');
  const [closedPinError, setClosedPinError] = useState('');

  // Widok i narzędzia Trybu Asystenta
  const [assistantView, setAssistantView] = useState('pos_service');
  const [assistantToolModal, setAssistantToolModal] = useState(null);
  const [toolInputVal, setToolInputVal] = useState('');

  // Formularz bazy produktów w Trybie Asystenta
  const [adminSearchQuery, setAdminSearchQuery] = useState('');
  const [editingProductId, setEditingProductId] = useState('');
  const [prodName, setProdName] = useState('');
  const [prodIcon, setProdIcon] = useState('📦');
  const [prodBarcode, setProdBarcode] = useState('');
  const [prodPrice, setProdPrice] = useState('');
  const [prodPriceType, setProdPriceType] = useState('piece');
  const [prodExpectedWeight, setProdExpectedWeight] = useState('');
  const [prodCategory, setProdCategory] = useState('produce');
  const [prodIs18Plus, setProdIs18Plus] = useState(false);
  const [prodShowInBrowser, setProdShowInBrowser] = useState(true);

  // Formularz kategorii w Trybie Asystenta
  const [editingCategoryId, setEditingCategoryId] = useState('');
  const [catNameInput, setCatNameInput] = useState('');
  const [catIconInput, setCatIconInput] = useState('🏷️');

  const [toast, setToast] = useState({ visible: false, text: '', type: 'success' });
  const toastTimeoutRef = useRef(null);
  const fileImportInputRef = useRef(null);

  const t = I18N[language] || I18N.pl;

  // ==========================================================================
  // PERSYSTENCJA LOCALSTORAGE I ZEGAR
  // ==========================================================================
  useEffect(() => {
    try {
      localStorage.setItem(LS_KEYS.PRODUCTS, JSON.stringify(products));
    } catch {}
  }, [products]);

  useEffect(() => {
    try {
      localStorage.setItem(LS_KEYS.CATEGORIES, JSON.stringify(categories));
    } catch {}
  }, [categories]);

  useEffect(() => {
    try {
      localStorage.setItem(
        LS_KEYS.SETTINGS,
        JSON.stringify({ storeName, language, voiceEnabled, isRegisterClosed, weightCheckEnabled })
      );
    } catch {}
  }, [storeName, language, voiceEnabled, isRegisterClosed, weightCheckEnabled]);

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setClockText(
        `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
      );
    };
    updateClock();
    const interval = setInterval(updateClock, 10000);
    return () => clearInterval(interval);
  }, []);

  const speak = (text) => {
    if (!voiceEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = t.speechLang;
      utterance.rate = 1.02;
      window.speechSynthesis.speak(utterance);
    } catch {}
  };

  const showToast = (text, type = 'success') => {
    setToast({ visible: true, text, type });
    if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
    toastTimeoutRef.current = setTimeout(() => {
      setToast((prev) => ({ ...prev, visible: false }));
    }, 2600);
  };

  // ==========================================================================
  // OBLICZENIA KOSZYKA I STATUSY BLOKAD
  // ==========================================================================
  const needs18PlusVerification = useMemo(
    () => cart.some((item) => item.is18Plus) && !ageVerified18Plus,
    [cart, ageVerified18Plus]
  );

  const isCustomerBlocked = useMemo(
    () => helpRequested || Boolean(weightMismatchLock) || Boolean(unknownBarcodeLock) || needs18PlusVerification,
    [helpRequested, weightMismatchLock, unknownBarcodeLock, needs18PlusVerification]
  );

  const totals = useMemo(() => {
    let subtotal = 0;
    let totalVat = 0;
    let itemCount = 0;

    cart.forEach((item) => {
      const lineTotal = item.isWeighted ? item.price * item.weightKg : item.price * item.qty;
      subtotal += lineTotal;
      itemCount += item.isWeighted ? 1 : item.qty;
      const vatRate = (item.vat || 23) / 100;
      totalVat += lineTotal - lineTotal / (1 + vatRate);
    });

    const clubcardDiscount = clubcardNumber && subtotal > 0 ? subtotal * 0.05 : 0;
    const afterClubcard = Math.max(0, subtotal - clubcardDiscount);

    let couponDiscount = 0;
    if (appliedCoupon && afterClubcard > 0) {
      if (appliedCoupon.type === 'fixed') {
        couponDiscount = Math.min(afterClubcard, appliedCoupon.value);
      } else if (appliedCoupon.type === 'percent') {
        couponDiscount = afterClubcard * (appliedCoupon.value / 100);
      }
    }

    const totalDiscount = clubcardDiscount + couponDiscount;
    const finalTotal = Math.max(0, subtotal - totalDiscount);

    return { subtotal, totalVat, itemCount, clubcardDiscount, couponDiscount, totalDiscount, finalTotal };
  }, [cart, clubcardNumber, appliedCoupon]);

  const selectedCartItem = useMemo(() => {
    if (cart.length === 0) return null;
    return cart.find((i) => i.uid === selectedCartUid) || cart[cart.length - 1];
  }, [cart, selectedCartUid]);

  // ==========================================================================
  // AKCJE KLIENTA (SKANOWANIE, WYBÓR BEZ KODU, WAGA, KONTROLA STREFY PAKOWANIA)
  // ==========================================================================
  const startCustomerShopping = () => {
    SoundFX.init();
    SoundFX.beep(1500, 0.08);
    setCustomerStage('shopping');
    speak(t.ttsWelcome(storeName));
  };

  const resetCurrentTransaction = (goToWelcome = true) => {
    setCart([]);
    setSelectedCartUid(null);
    setAgeVerified18Plus(false);
    setClubcardNumber('');
    setAppliedCoupon(null);
    setHasOwnBagDeclared(false);
    setHelpRequested(false);
    setWeightMismatchLock(null);
    setUnknownBarcodeLock(null);
    setScalingProduct(null);
    setWeightCheckProduct(null);
    setIsCatalogOpen(false);
    setPaymentView('methods');
    setCustomerStage(goToWelcome ? 'welcome' : 'shopping');
  };

  const commitItemToCart = (product, qty = 1, weightKg = null, weightStatus = 'OK') => {
    SoundFX.beep(1850, 0.1);
    const isWeighted = product.priceType === 'weight';

    if (isWeighted && weightKg) {
      const uid = 'w_' + Date.now() + Math.random();
      setCart((prev) => [
        ...prev,
        {
          uid,
          id: product.id,
          barcode: product.barcode,
          price: product.price,
          vat: product.vat || 23,
          qty: 1,
          isWeighted: true,
          weightKg,
          weightStatus,
          is18Plus: !!product.is18Plus,
          names: product.names,
          icon: product.icon,
          unit: 'kg'
        }
      ]);
      setSelectedCartUid(uid);
    } else {
      setCart((prev) => {
        const existing = prev.find((item) => item.id === product.id && !item.isWeighted);
        if (existing) {
          setSelectedCartUid(existing.uid);
          return prev.map((item) =>
            item.uid === existing.uid ? { ...item, qty: item.qty + qty, weightStatus } : item
          );
        }
        const uid = 'i_' + product.id + '_' + Date.now();
        setSelectedCartUid(uid);
        return [
          ...prev,
          {
            uid,
            id: product.id,
            barcode: product.barcode,
            price: product.price,
            vat: product.vat || 23,
            qty,
            isWeighted: false,
            weightKg: null,
            weightStatus,
            is18Plus: !!product.is18Plus,
            names: product.names,
            icon: product.icon,
            unit: product.unit
          }
        ];
      });
    }

    if (product.is18Plus && !ageVerified18Plus) {
      speak(t.ttsAge);
    } else {
      speak(t.ttsAdded(product.names[language]));
    }
  };

  const handleCustomerProductSelect = (product) => {
    setIsCatalogOpen(false);
    if (product.priceType === 'weight') {
      setScalingProduct(product);
      setScaleReady(false);
      triggerReweigh();
      return;
    }

    const expectedG = Number(product.expectedWeight || 0);
    if (weightCheckEnabled && expectedG > 0) {
      setWeightCheckProduct(product);
      setWeightCheckQty(1);
      setWeightCheckInput('');
      return;
    }

    commitItemToCart(product, 1, null, weightCheckEnabled ? 'OK' : 'POMINIĘTO');
  };

  const triggerReweigh = () => {
    setScaleReady(false);
    const targetWeight = Number((Math.random() * 1.15 + 0.25).toFixed(3));
    let step = 0;
    const interval = setInterval(() => {
      step++;
      const current =
        step < 5 ? Number((targetWeight * (step / 5) + Math.random() * 0.03).toFixed(3)) : targetWeight;
      setCurrentScaleWeight(current);
      if (step >= 5) {
        clearInterval(interval);
        SoundFX.beep(1600, 0.08);
        setScaleReady(true);
      }
    }, 85);
  };

  const submitBaggingWeight = () => {
    if (!weightCheckProduct) return;
    const readGrams = parseFloat(weightCheckInput);
    if (isNaN(readGrams) || readGrams <= 0) return;

    const expectedTotalG = Number(weightCheckProduct.expectedWeight) * weightCheckQty;
    const diffG = Math.round(readGrams - expectedTotalG);

    if (Math.abs(diffG) <= WEIGHT_TOLERANCE_GRAMS) {
      const prod = weightCheckProduct;
      const q = weightCheckQty;
      setWeightCheckProduct(null);
      commitItemToCart(prod, q, null, `OK (${readGrams}g)`);
    } else {
      SoundFX.errorBeep();
      setWeightMismatchLock({
        product: weightCheckProduct,
        qty: weightCheckQty,
        expectedG: expectedTotalG,
        actualG: readGrams,
        diffG
      });
      setWeightCheckProduct(null);
      speak(t.ttsWeightErr);
    }
  };

  const handleBaggingWeightDigit = (digit) => {
    if (weightCheckInput.length >= 6) return;
    if (digit === '.' && weightCheckInput.includes('.')) return;
    SoundFX.beep(1400, 0.05);
    setWeightCheckInput((prev) => prev + digit);
  };

  // ==========================================================================
  // NASŁUCHIWANIE FIZYCZNEGO SKANERA KODÓW KRESKOWYCH W TLE
  // ==========================================================================
  useEffect(() => {
    let buffer = '';
    let timeout = null;

    const handleKeyDown = (e) => {
      if (isRegisterClosed || isAuthModalOpen || scalingProduct || weightCheckProduct || assistantToolModal) return;
      if (
        document.activeElement &&
        (document.activeElement.tagName === 'INPUT' ||
          document.activeElement.tagName === 'TEXTAREA' ||
          document.activeElement.tagName === 'SELECT')
      ) {
        return;
      }

      if (e.key === 'Enter' && buffer.length >= 2) {
        e.preventDefault();
        const code = buffer.trim().toUpperCase();
        buffer = '';

        if (terminalMode === 'assistant') {
          const found = products.find((p) => p.barcode === code);
          if (found) {
            commitItemToCart(found, 1, found.priceType === 'weight' ? 0.5 : null, 'ASYSTENT');
            showToast(`Asystent zeskanował: ${found.names.pl}`, 'success');
          } else {
            SoundFX.errorBeep();
            showToast(`Nieznany kod PLU/EAN: ${code}`, 'error');
          }
          return;
        }

        if (isCustomerBlocked) return;

        if (COUPONS_DB[code]) {
          setAppliedCoupon(COUPONS_DB[code]);
          SoundFX.successChord();
          showToast(`Zeskanowano kupon ${code}`, 'success');
          if (customerStage === 'welcome') setCustomerStage('shopping');
          return;
        }

        const product = products.find((p) => p.barcode === code);
        if (product) {
          if (customerStage === 'welcome') {
            setCustomerStage('shopping');
          }
          handleCustomerProductSelect(product);
        } else {
          SoundFX.errorBeep();
          setUnknownBarcodeLock({ code, time: clockText });
          speak(t.ttsUnknownBarcode);
        }
        return;
      }

      if (/^[a-zA-Z0-9]$/.test(e.key)) {
        buffer += e.key;
        clearTimeout(timeout);
        timeout = setTimeout(() => {
          buffer = '';
        }, 180);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      clearTimeout(timeout);
    };
  }, [
    terminalMode,
    customerStage,
    isCustomerBlocked,
    isAuthModalOpen,
    isRegisterClosed,
    scalingProduct,
    weightCheckProduct,
    assistantToolModal,
    products,
    ageVerified18Plus,
    language,
    weightCheckEnabled,
    clockText
  ]);

  // ==========================================================================
  // AUTORYZACJA I NARZĘDZIA LOKALNEGO TRYBU ASYSTENTA
  // ==========================================================================
  const openAssistantAuth = () => {
    setAuthPinInput('');
    setAuthPinError('');
    setIsAuthModalOpen(true);
  };

  const handleAuthPinDigit = (digit) => {
    if (authPinInput.length >= 4) return;
    SoundFX.beep(1400, 0.05);
    const next = authPinInput + digit;
    setAuthPinInput(next);
    if (next.length === 4) {
      setTimeout(() => {
        if (next === STAFF_PIN) {
          SoundFX.successChord();
          setIsAuthModalOpen(false);
          setTerminalMode('assistant');
          setAssistantView('pos_service');
        } else {
          SoundFX.errorBeep();
          setAuthPinError('Nieprawidłowy kod PIN pracownika!');
          setAuthPinInput('');
        }
      }, 120);
    }
  };

  const handleClosedRegisterPinDigit = (digit) => {
    if (closedPinInput.length >= 4) return;
    SoundFX.beep(1400, 0.05);
    const next = closedPinInput + digit;
    setClosedPinInput(next);
    if (next.length === 4) {
      setTimeout(() => {
        if (next === STAFF_PIN) {
          SoundFX.successChord();
          setIsRegisterClosed(false);
          setClosedPinInput('');
          setClosedPinError('');
          showToast('Kasa została ponownie otwarta', 'success');
        } else {
          SoundFX.errorBeep();
          setClosedPinError('Nieprawidłowy kod PIN obsługi!');
          setClosedPinInput('');
        }
      }, 120);
    }
  };

  const returnToCustomerMode = () => {
    SoundFX.beep(1300, 0.08);
    setTerminalMode('customer');
    setAssistantToolModal(null);
    if (cart.length > 0 && customerStage === 'welcome') {
      setCustomerStage('shopping');
    }
    showToast('Powrót do trybu klienta', 'success');
  };

  const assistantApproveAge = () => {
    setAgeVerified18Plus(true);
    SoundFX.successChord();
    showToast('Wiek 18+ zatwierdzony przez asystenta', 'success');
  };

  const assistantResolveWeight = () => {
    if (!weightMismatchLock) return;
    const { product, qty, actualG } = weightMismatchLock;
    setWeightMismatchLock(null);
    commitItemToCart(product, qty, null, `ASYSTENT (${actualG}g)`);
    SoundFX.successChord();
    showToast('Niezgodność wagi zaakceptowana przez asystenta', 'success');
  };

  const assistantTareScale = () => {
    setWeightMismatchLock(null);
    setScaleTarredOffset((prev) => prev + 1);
    SoundFX.beep(1600, 0.1);
    showToast('Waga strefy pakowania wytarowana (0.000 kg)', 'success');
  };

  const assistantClearHelp = () => {
    setHelpRequested(false);
    SoundFX.beep(1500, 0.08);
    showToast('Zamknięto alert wezwania pomocy', 'success');
  };

  const assistantClearUnknownBarcode = () => {
    setUnknownBarcodeLock(null);
    SoundFX.beep(1500, 0.08);
    showToast('Odblokowano kasę po nieznanym kodzie kreskowym', 'success');
  };

  const assistantAddUnknownBarcodeToCatalog = () => {
    if (!unknownBarcodeLock) return;
    const scannedCode = unknownBarcodeLock.code;
    setUnknownBarcodeLock(null);
    resetProductForm();
    setProdBarcode(scannedCode);
    setAssistantView('catalog_json');
    showToast(`Wypełniono kod ${scannedCode} w formularzu nowego produktu`, 'success');
  };

  const assistantRemoveSelectedItem = () => {
    if (!selectedCartItem) {
      SoundFX.errorBeep();
      showToast('Zaznacz pozycję na paragonie', 'error');
      return;
    }
    const nextCart = cart.filter((i) => i.uid !== selectedCartItem.uid);
    setCart(nextCart);
    if (!nextCart.some((i) => i.is18Plus)) {
      setAgeVerified18Plus(false);
    }
    SoundFX.beep(1100, 0.08);
    showToast(`Usunięto pozycję: ${selectedCartItem.names.pl}`, 'success');
  };

  const assistantUpdateSelectedQty = (newQty) => {
    if (!selectedCartItem || selectedCartItem.isWeighted) return;
    const parsed = Math.max(1, parseInt(newQty, 10) || 1);
    setCart((prev) =>
      prev.map((item) => (item.uid === selectedCartItem.uid ? { ...item, qty: parsed } : item))
    );
    setAssistantToolModal(null);
    SoundFX.successChord();
    showToast(`Zmieniono ilość na ${parsed} ${selectedCartItem.unit}`, 'success');
  };

  const assistantAddBag = () => {
    const bagProduct = products.find((p) => p.category === 'bags') || {
      id: 'bag_sys',
      barcode: '901',
      price: 0.99,
      priceType: 'piece',
      vat: 23,
      is18Plus: false,
      unit: 'szt.',
      icon: '🛍️',
      names: { pl: 'Torba Ekologiczna QSHOP', en: 'QSHOP Eco Bag', de: 'QSHOP Einkaufstasche' }
    };
    commitItemToCart(bagProduct, 1, null, 'ASYSTENT');
    showToast('Dodano torbę zakupową do paragonu', 'success');
  };

  const assistantAddByCode = (rawCode) => {
    const code = rawCode.trim().toUpperCase();
    const product = products.find((p) => p.barcode === code);
    if (!product) {
      SoundFX.errorBeep();
      showToast(`Nie znaleziono produktu o kodzie PLU/EAN: ${code}`, 'error');
      return;
    }
    commitItemToCart(product, 1, product.priceType === 'weight' ? 0.5 : null, 'ASYSTENT');
    setAssistantToolModal(null);
    showToast(`Dodano ręcznie: ${product.names.pl}`, 'success');
  };

  const assistantSuspendOrRestoreTx = () => {
    if (suspendedTransaction) {
      setCart(suspendedTransaction.cart);
      setClubcardNumber(suspendedTransaction.clubcardNumber);
      setAppliedCoupon(suspendedTransaction.appliedCoupon);
      setAgeVerified18Plus(suspendedTransaction.ageVerified18Plus);
      setSuspendedTransaction(null);
      SoundFX.successChord();
      showToast('Przywrócono zawieszoną transakcję na paragon', 'success');
    } else {
      if (cart.length === 0) {
        SoundFX.errorBeep();
        showToast('Brak aktywnego paragonu do zawieszenia', 'error');
        return;
      }
      setSuspendedTransaction({
        cart: [...cart],
        clubcardNumber,
        appliedCoupon,
        ageVerified18Plus,
        time: clockText
      });
      resetCurrentTransaction(false);
      SoundFX.beep(1200, 0.12);
      showToast('Transakcja została zawieszona w pamięci kasy', 'success');
    }
  };

  // ==========================================================================
  // ZARZĄDZANIE PRODUKTAMI, KATEGORIAMI I PLIKIEM .JSON W TRYBIE ASYSTENTA
  // ==========================================================================
  const resetProductForm = () => {
    setEditingProductId('');
    setProdName('');
    setProdIcon('📦');
    setProdBarcode('');
    setProdPrice('');
    setProdPriceType('piece');
    setProdExpectedWeight('');
    setProdCategory(categories.find((c) => c.id !== 'all')?.id || 'produce');
    setProdIs18Plus(false);
    setProdShowInBrowser(true);
  };

  const startEditProduct = (p) => {
    setEditingProductId(p.id);
    setProdName(p.names.pl);
    setProdIcon(p.icon || '📦');
    setProdBarcode(p.barcode);
    setProdPrice(String(p.price));
    setProdPriceType(p.priceType || 'piece');
    setProdExpectedWeight(p.expectedWeight ? String(p.expectedWeight) : '');
    setProdCategory(p.category || 'produce');
    setProdIs18Plus(!!p.is18Plus);
    setProdShowInBrowser(p.showInBrowser !== false);
  };

  const handleSaveProduct = (e) => {
    e.preventDefault();
    const name = prodName.trim();
    const barcode = prodBarcode.trim().toUpperCase();
    const price = parseFloat(prodPrice);
    if (!name || !barcode || isNaN(price) || price <= 0) return;

    const unitMap = { piece: 'szt.', weight: 'kg', pack: 'opak.' };
    const unit = unitMap[prodPriceType] || 'szt.';
    const expectedWeight =
      prodPriceType === 'weight' ? 0 : Math.max(0, parseInt(prodExpectedWeight || '0', 10));

    if (editingProductId) {
      setProducts((prev) =>
        prev.map((item) =>
          item.id === editingProductId
            ? {
                ...item,
                barcode,
                category: prodCategory,
                price,
                priceType: prodPriceType,
                expectedWeight,
                is18Plus: prodIs18Plus,
                showInBrowser: prodShowInBrowser,
                unit,
                icon: prodIcon.trim() || '📦',
                names: { pl: name, en: name, de: name }
              }
            : item
        )
      );
      showToast(`Zaktualizowano produkt: ${name}`, 'success');
    } else {
      const newProd = {
        id: 'prod_' + Date.now(),
        barcode,
        category: prodCategory,
        price,
        priceType: prodPriceType,
        vat: 23,
        expectedWeight,
        is18Plus: prodIs18Plus,
        showInBrowser: prodShowInBrowser,
        unit,
        icon: prodIcon.trim() || '📦',
        names: { pl: name, en: name, de: name }
      };
      setProducts((prev) => [newProd, ...prev]);
      showToast(`Dodano nowy produkt: ${name}`, 'success');
    }
    SoundFX.successChord();
    resetProductForm();
  };

  const handleDeleteProduct = (prodId) => {
    const target = products.find((p) => p.id === prodId);
    setProducts((prev) => prev.filter((p) => p.id !== prodId));
    if (editingProductId === prodId) {
      resetProductForm();
    }
    SoundFX.beep(1000, 0.08);
    showToast(`Usunięto produkt${target ? `: ${target.names.pl}` : ''}`, 'success');
  };

  const resetCategoryForm = () => {
    setEditingCategoryId('');
    setCatNameInput('');
    setCatIconInput('🏷️');
  };

  const startEditCategory = (cat) => {
    setEditingCategoryId(cat.id);
    setCatNameInput(cat.names.pl);
    setCatIconInput(cat.icon || '🏷️');
  };

  const handleSaveCategory = (e) => {
    e.preventDefault();
    const name = catNameInput.trim();
    if (!name) return;
    const icon = catIconInput.trim() || '🏷️';

    if (editingCategoryId) {
      setCategories((prev) =>
        prev.map((c) =>
          c.id === editingCategoryId
            ? { ...c, icon, names: { ...c.names, pl: name, en: name, de: name } }
            : c
        )
      );
      showToast(`Zaktualizowano kategorię: ${name}`, 'success');
    } else {
      const newId = 'cat_' + Date.now();
      setCategories((prev) => [
        ...prev,
        { id: newId, icon, names: { pl: name, en: name, de: name } }
      ]);
      setProdCategory(newId);
      showToast(`Dodano kategorię: ${name}`, 'success');
    }
    SoundFX.successChord();
    resetCategoryForm();
  };

  const handleDeleteCategory = (catId) => {
    if (catId === 'all') return;
    const fallbackCat = categories.find((c) => c.id !== 'all' && c.id !== catId)?.id || 'all';
    setCategories((prev) => prev.filter((c) => c.id !== catId));
    setProducts((prev) =>
      prev.map((p) => (p.category === catId ? { ...p, category: fallbackCat } : p))
    );
    if (selectedCategory === catId) setSelectedCategory('all');
    if (prodCategory === catId) setProdCategory(fallbackCat);
    if (editingCategoryId === catId) resetCategoryForm();
    SoundFX.beep(1000, 0.08);
    showToast('Usunięto kategorię z bazy', 'success');
  };

  const handleExportConfigFile = () => {
    const payload = {
      version: 3,
      exportedAt: new Date().toISOString(),
      settings: { storeName, language, voiceEnabled, weightCheckEnabled },
      categories,
      products
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `qshop-pos-baza-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('Wyeksportowano bazę produktów i kategorii do .JSON', 'success');
  };

  const handleImportConfigFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(String(ev.target?.result || '{}'));
        if (!Array.isArray(parsed.products) || parsed.products.length === 0) {
          throw new Error('Invalid file');
        }
        setProducts(parsed.products);
        if (Array.isArray(parsed.categories) && parsed.categories.length > 0) {
          setCategories(parsed.categories);
        }
        if (parsed.settings?.storeName) {
          setStoreName(parsed.settings.storeName);
        }
        if (typeof parsed.settings?.voiceEnabled === 'boolean') {
          setVoiceEnabled(parsed.settings.voiceEnabled);
        }
        if (typeof parsed.settings?.weightCheckEnabled === 'boolean') {
          setWeightCheckEnabled(parsed.settings.weightCheckEnabled);
        }
        SoundFX.successChord();
        showToast(
          `Wczytano ${parsed.products.length} produktów${
            Array.isArray(parsed.categories) ? ` oraz ${parsed.categories.length} kategorii` : ''
          } z pliku`,
          'success'
        );
      } catch {
        SoundFX.errorBeep();
        showToast('Nieprawidłowy plik konfiguracji .JSON', 'error');
      } finally {
        if (fileImportInputRef.current) fileImportInputRef.current.value = '';
      }
    };
    reader.readAsText(file);
  };

  // ==========================================================================
  // PŁATNOŚCI KLIENTA
  // ==========================================================================
  useEffect(() => {
    if (customerStage !== 'payment' || paymentView !== 'blik' || blikStage !== 'input') return;
    const timer = setInterval(() => {
      setBlikSecondsLeft((prev) => {
        if (prev <= 1) {
          setBlikInput('');
          return 120;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [customerStage, paymentView, blikStage]);

  useEffect(() => {
    if (customerStage !== 'payment' || paymentView !== 'receipt') return;
    const timer = setInterval(() => {
      setFiscalCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          resetCurrentTransaction(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [customerStage, paymentView]);

  const openCustomerPayment = () => {
    if (cart.length === 0 || isCustomerBlocked) return;
    SoundFX.beep(1500, 0.08);
    setPaymentView('methods');
    setCustomerStage('payment');
  };

  const finalizePaymentSuccess = (methodLabel) => {
    const now = new Date();
    const receiptObj = {
      items: [...cart],
      totalPaid: totals.finalTotal,
      totalDiscount: totals.totalDiscount,
      clubcardNumber,
      methodLabel,
      authCode: Math.floor(100000 + Math.random() * 900000),
      datetime: now.toISOString().slice(0, 10) + ' ' + now.toTimeString().slice(0, 5)
    };
    setLastReceiptData(receiptObj);
    setFiscalCountdown(10);
    setPaymentView('receipt');
    speak(t.ttsSuccess);
  };

  const visibleCatalogProducts = useMemo(() => {
    let list = products.filter((p) => p.showInBrowser === true);
    if (selectedCategory !== 'all') {
      list = list.filter((p) => p.category === selectedCategory);
    }
    if (catalogSearch.trim()) {
      const q = catalogSearch.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.names[language].toLowerCase().includes(q) ||
          p.names.pl.toLowerCase().includes(q) ||
          p.barcode.toLowerCase().includes(q)
      );
    }
    return list;
  }, [products, selectedCategory, catalogSearch, language]);

  const filteredAdminProducts = useMemo(() => {
    const q = adminSearchQuery.trim().toLowerCase();
    return products.filter(
      (p) => p.names.pl.toLowerCase().includes(q) || p.barcode.toLowerCase().includes(q)
    );
  }, [products, adminSearchQuery]);

  // ==========================================================================
  // RENDEROWANIE INTERFEJSU
  // ==========================================================================
  return (
    <div className="h-screen w-screen overflow-hidden relative select-none font-sans bg-[#E8EEF5] text-slate-900">
      {/* =================================================================== */}
      {/* WIDOK A: TRYB KLIENTA                                               */}
      {/* =================================================================== */}
      {terminalMode === 'customer' && (
        <div className="h-full w-full flex flex-col">
          {/* PASEK GÓRNY KLIENTA */}
          <header className="bg-[#00539F] text-white px-4 sm:px-6 py-2.5 flex items-center justify-between border-b-4 border-[#EE1C2E] shadow-md shrink-0">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={openAssistantAuth}
                title="Tryb Asystenta / Logowanie pracownika"
                className="bg-white hover:bg-blue-50 rounded-xl px-3 py-1.5 flex items-center gap-2 shadow-xs transition cursor-pointer group"
              >
                <QShopLogo className="h-7 w-auto" color="#0f172a" accentColor="#EE1C2E" showText={true} />
                <ShieldCheck className="w-4 h-4 text-[#00539F] opacity-60 group-hover:opacity-100" />
              </button>

              <div className="bg-[#003b73] border border-white/20 px-3.5 py-1.5 rounded-xl flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="font-black text-sm sm:text-base tracking-wide">{LANE_NUMBER}</span>
              </div>

              {/* Przełącznik języka */}
              <div className="hidden sm:flex items-center gap-1 bg-[#003b73] p-1 rounded-xl border border-white/15">
                {[
                  { id: 'pl', flag: '🇵🇱', label: 'PL' },
                  { id: 'en', flag: '🇬🇧', label: 'EN' },
                  { id: 'de', flag: '🇩🇪', label: 'DE' }
                ].map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => setLanguage(l.id)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-black transition cursor-pointer ${
                      language === l.id
                        ? 'bg-white text-[#00539F] shadow-2xs'
                        : 'text-blue-100 hover:bg-white/10'
                    }`}
                  >
                    {l.flag} {l.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  SoundFX.beep(880, 0.22, 'triangle');
                  setHelpRequested(true);
                  speak(t.ttsHelp);
                }}
                className="bg-[#EE1C2E] hover:bg-[#d11424] active:bg-[#b50e1c] text-white font-black px-4 sm:px-5 py-2.5 rounded-xl flex items-center gap-2 text-xs sm:text-sm shadow-md border-b-2 border-[#990a16] transition cursor-pointer"
              >
                <BellRing className="w-5 h-5" />
                <span>{t.helpBtn}</span>
              </button>
            </div>
          </header>

          {/* STAN 1: EKRAN POWITALNY KLIENTA */}
          {customerStage === 'welcome' && (
            <div
              onClick={startCustomerShopping}
              className="flex-1 flex flex-col items-center justify-center p-6 cursor-pointer relative"
            >
              <div className="bg-white border-2 border-slate-200 rounded-[2rem] max-w-2xl w-full p-8 sm:p-12 shadow-xl text-center flex flex-col items-center">
                <QShopLogo className="h-32 sm:h-36 w-auto mb-5" color="#0f172a" accentColor="#EE1C2E" showText={true} />
                <div className="w-24 h-1.5 rounded-full bg-[#EE1C2E] mb-6" />
                <h1 className="text-3xl sm:text-5xl font-black text-[#00539F] tracking-tight mb-3">
                  {t.welcomePrefix} {storeName}
                </h1>
                <p className="text-sm sm:text-base text-slate-500 font-semibold mb-8">
                  {t.welcomeSub}
                </p>
                <div className="w-full sm:w-auto inline-flex items-center justify-center gap-4 bg-[#00539F] hover:bg-[#00407c] text-white font-black text-xl sm:text-2xl px-10 py-5 rounded-2xl shadow-lg border-b-4 border-[#EE1C2E]">
                  <ShoppingBag className="w-7 h-7" />
                  <span>{t.welcomeCta}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  openAssistantAuth();
                }}
                className="absolute bottom-4 right-4 bg-white/90 hover:bg-white border border-slate-300 text-slate-600 hover:text-[#00539F] px-3.5 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 shadow-xs cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4 text-[#00539F]" />
                <span>Obsługa</span>
              </button>
            </div>
          )}

          {/* STAN 2: AKTYWNE SKANOWANIE / KOSZYK KLIENTA */}
          {customerStage === 'shopping' && (
            <div className="flex-1 flex flex-col overflow-hidden p-3 sm:p-4 gap-3">
              {/* Środkowa część: Lista zakupów (60%) + Podsumowanie i akcje główne (40%) */}
              <div className="flex-1 flex flex-col lg:flex-row gap-3.5 overflow-hidden">
                {/* LEWA / CENTRALNA CZĘŚĆ: PARAGON KLIENTA */}
                <div className="w-full lg:w-[60%] bg-white rounded-2xl border border-slate-300 shadow-sm flex flex-col h-full overflow-hidden">
                  <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between shrink-0">
                    <div className="flex items-center gap-2">
                      <Receipt className="w-5 h-5 text-[#00539F]" />
                      <h2 className="font-black text-base text-[#00539F]">{t.receiptTitle}</h2>
                    </div>
                    {hasOwnBagDeclared && (
                      <span className="bg-emerald-100 text-emerald-800 text-xs font-extrabold px-2.5 py-1 rounded-lg">
                        ✓ Własna torba w strefie pakowania
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-12 px-4 py-2 bg-slate-100/80 border-b border-slate-200 text-[11px] font-black uppercase text-slate-500 shrink-0">
                    <div className="col-span-6">Produkt</div>
                    <div className="col-span-2 text-center">Ilość / Waga</div>
                    <div className="col-span-2 text-right">Cena jedn.</div>
                    <div className="col-span-2 text-right">Wartość</div>
                  </div>

                  <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
                    {cart.length === 0 ? (
                      <div className="h-full flex flex-col items-center justify-center text-center p-8 text-slate-400">
                        <ScanBarcode className="w-12 h-12 text-[#00539F]/40 mb-3" />
                        <p className="font-black text-slate-700 text-lg mb-1">
                          Zeskanuj pierwszy produkt
                        </p>
                        <p className="text-xs max-w-sm">
                          Przyłóż kod kreskowy do czytnika lub użyj przycisku „Wyszukaj produkt bez kodu” na dole ekranu.
                        </p>
                      </div>
                    ) : (
                      cart.map((item, idx) => {
                        const isLast = idx === cart.length - 1;
                        const lineVal = item.isWeighted
                          ? item.price * item.weightKg
                          : item.price * item.qty;
                        return (
                          <div
                            key={item.uid}
                            className={`grid grid-cols-12 items-center px-4 py-3 text-sm ${
                              isLast ? 'bg-blue-50/90 border-l-4 border-[#00539F]' : 'bg-white'
                            }`}
                          >
                            <div className="col-span-6 flex items-center gap-2.5 min-w-0 pr-2">
                              <span className="text-2xl shrink-0">{item.icon}</span>
                              <div className="min-w-0">
                                <div className="font-extrabold text-slate-900 truncate">
                                  {item.names[language]}
                                  {item.is18Plus && (
                                    <span className="ml-1.5 bg-[#EE1C2E] text-white text-[10px] font-black px-1.5 py-0.5 rounded">
                                      18+
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                            <div className="col-span-2 text-center font-mono font-extrabold text-xs text-[#00539F]">
                              {item.isWeighted
                                ? `${item.weightKg.toFixed(3)} kg`
                                : `${item.qty} ${item.unit}`}
                            </div>
                            <div className="col-span-2 text-right font-mono text-xs text-slate-500">
                              {formatPrice(item.price)}
                            </div>
                            <div className="col-span-2 text-right font-mono font-black text-slate-950">
                              {formatPrice(lineVal)}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>

                  {(clubcardNumber || appliedCoupon) && (
                    <div className="px-4 py-2.5 bg-emerald-50 border-t border-emerald-200 flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold text-emerald-800 shrink-0">
                      <div className="flex items-center gap-3">
                        {clubcardNumber && (
                          <span>★ Karta Clubcard ({clubcardNumber}): -5%</span>
                        )}
                        {appliedCoupon && (
                          <span>🎟 Kupon {appliedCoupon.code} ({appliedCoupon.label})</span>
                        )}
                      </div>
                      <span className="font-mono text-sm">
                        -{formatPrice(totals.totalDiscount)}
                      </span>
                    </div>
                  )}
                </div>

                {/* PRAWA CZĘŚĆ: PODSUMOWANIE I AKCJE GŁÓWNE */}
                <div className="w-full lg:w-[40%] bg-white rounded-2xl border border-slate-300 shadow-sm p-5 flex flex-col justify-between">
                  <div>
                    <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 mb-4 flex items-center justify-between">
                      <span className="text-sm font-extrabold text-slate-600">{t.itemsLabel}</span>
                      <span className="text-2xl font-mono font-black text-[#00539F]">
                        {totals.itemCount}
                      </span>
                    </div>

                    <div className="bg-blue-50/80 border-2 border-[#00539F]/25 rounded-2xl p-5 mb-4 text-center">
                      <span className="text-xs font-black uppercase tracking-wider text-[#00539F] block mb-1">
                        {t.totalDue}
                      </span>
                      <span className="text-4xl sm:text-5xl font-mono font-black text-slate-950">
                        {formatPrice(totals.finalTotal)}
                      </span>
                      {totals.totalDiscount > 0 && (
                        <div className="text-xs font-extrabold text-[#007A33] mt-2">
                          {t.savingsLabel}: -{formatPrice(totals.totalDiscount)}
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setClubcardInput(clubcardNumber);
                        setIsClubcardModalOpen(true);
                      }}
                      className={`w-full py-3.5 px-4 rounded-2xl border-2 font-black text-sm flex items-center justify-center gap-2.5 transition cursor-pointer mb-3 ${
                        clubcardNumber
                          ? 'bg-emerald-50 border-[#007A33] text-[#007A33]'
                          : 'bg-blue-50 hover:bg-blue-100 border-[#00539F]/30 text-[#00539F]'
                      }`}
                    >
                      <Award className="w-5 h-5" />
                      <span>{clubcardNumber ? t.clubcardActive : t.clubcardBtn}</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    disabled={cart.length === 0 || isCustomerBlocked}
                    onClick={openCustomerPayment}
                    className="w-full py-5 px-6 rounded-2xl bg-[#007A33] hover:bg-[#006329] active:bg-[#004d20] disabled:bg-slate-200 disabled:text-slate-400 text-white font-black text-xl sm:text-2xl shadow-lg border-b-4 border-[#004d20] disabled:border-slate-300 flex items-center justify-center gap-3 transition cursor-pointer"
                  >
                    <CreditCard className="w-7 h-7" />
                    <span>{t.payNowBtn}</span>
                  </button>
                </div>
              </div>

              {/* PASEK DOLNY KLIENTA: SZYBKIE AKCJE */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setCatalogSearch('');
                    setSelectedCategory(categories.find((c) => c.id !== 'all')?.id || 'all');
                    setIsCatalogOpen(true);
                  }}
                  className="py-3.5 px-4 rounded-2xl bg-[#00539F] hover:bg-[#00407c] text-white font-black text-sm sm:text-base flex items-center justify-center gap-2.5 shadow-sm border-b-4 border-[#003566] cursor-pointer"
                >
                  <LayoutGrid className="w-5 h-5" />
                  <span>{t.searchNoBarcodeBtn}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setHasOwnBagDeclared(true);
                    SoundFX.beep(1600, 0.08);
                    showToast('Zatwierdzono własną torbę w strefie pakowania', 'success');
                  }}
                  className={`py-3.5 px-4 rounded-2xl font-black text-sm sm:text-base flex items-center justify-center gap-2.5 border-2 transition cursor-pointer ${
                    hasOwnBagDeclared
                      ? 'bg-emerald-50 border-[#007A33] text-[#007A33]'
                      : 'bg-white hover:bg-slate-50 border-slate-300 text-slate-800'
                  }`}
                >
                  <ShoppingBag className="w-5 h-5 text-[#00539F]" />
                  <span>{t.ownBagBtn}</span>
                </button>
              </div>
            </div>
          )}

          {/* STAN 3: EKRAN BLOKADY / OCZEKIWANIA KLIENTA */}
          {isCustomerBlocked && (
            <div className="fixed inset-0 z-40 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
              <div className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border-4 border-[#EE1C2E]">
                <div className="bg-[#EE1C2E] text-white px-6 py-4 flex items-center justify-between">
                  <div className="flex items-center gap-2.5 font-black text-lg">
                    <AlertTriangle className="w-6 h-6" />
                    <span>
                      {weightMismatchLock
                        ? t.lockWeightTitle
                        : unknownBarcodeLock
                        ? t.lockUnknownBarcodeTitle
                        : needs18PlusVerification
                        ? t.lockAgeTitle
                        : t.lockHelpTitle}
                    </span>
                  </div>
                  <span className="font-mono text-xs bg-black/25 px-2.5 py-1 rounded-lg">
                    {LANE_NUMBER}
                  </span>
                </div>

                <div className="p-7 text-center">
                  <p className="text-base font-bold text-slate-700 mb-6">
                    {weightMismatchLock
                      ? t.lockWeightDesc
                      : unknownBarcodeLock
                      ? t.lockUnknownBarcodeDesc
                      : needs18PlusVerification
                      ? t.lockAgeDesc
                      : t.lockHelpDesc}
                  </p>

                  <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-xs font-extrabold text-amber-900 mb-6">
                    Asystent sklepu otrzymał powiadomienie na terminalu stanowiskowym.
                  </div>

                  <button
                    type="button"
                    onClick={openAssistantAuth}
                    className="w-full py-4 px-5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-black text-sm flex items-center justify-center gap-2.5 shadow-lg cursor-pointer"
                  >
                    <ShieldCheck className="w-5 h-5 text-amber-400" />
                    <span>Panel Asystenta (Odblokuj / Zweryfikuj)</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* STAN 4: EKRAN PŁATNOŚCI KLIENTA */}
          {customerStage === 'payment' && (
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 flex items-center justify-center">
              <div className="bg-white border-2 border-slate-300 rounded-3xl max-w-4xl w-full overflow-hidden shadow-xl">
                <div className="bg-[#00539F] text-white px-6 py-4 flex items-center justify-between border-b-4 border-[#EE1C2E]">
                  <div>
                    <h2 className="font-black text-xl">Płatność za zakupy</h2>
                    <p className="text-xs text-blue-100">
                      Do zapłaty: <strong className="font-mono text-base">{formatPrice(totals.finalTotal)}</strong>
                    </p>
                  </div>
                  {paymentView !== 'receipt' && (
                    <button
                      type="button"
                      onClick={() => setCustomerStage('shopping')}
                      className="px-4 py-2 rounded-xl bg-[#003b73] hover:bg-[#002c57] text-white font-extrabold text-xs sm:text-sm flex items-center gap-2 cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>Wróć do koszyka</span>
                    </button>
                  )}
                </div>

                <div className="p-6">
                  {paymentView === 'methods' && (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <button
                        type="button"
                        onClick={() => {
                          setTermStage('tap');
                          setTermPinInput('');
                          setPaymentView('card');
                        }}
                        className="p-6 rounded-2xl border-2 border-slate-200 hover:border-[#00539F] bg-slate-50 hover:bg-blue-50/40 text-left flex flex-col justify-between gap-4 transition cursor-pointer"
                      >
                        <div className="w-14 h-14 rounded-2xl bg-[#00539F] text-white flex items-center justify-center shadow-md">
                          <CreditCard className="w-7 h-7" />
                        </div>
                        <div>
                          <h3 className="font-black text-xl text-slate-900 mb-1">Karta płatnicza</h3>
                          <p className="text-xs text-slate-500">Zbliżeniowo NFC, Apple Pay, Google Pay, PIN</p>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setBlikInput('');
                          setBlikSecondsLeft(120);
                          setBlikStage('input');
                          setPaymentView('blik');
                        }}
                        className="p-6 rounded-2xl border-2 border-slate-200 hover:border-[#EE1C2E] bg-slate-50 hover:bg-rose-50/40 text-left flex flex-col justify-between gap-4 transition cursor-pointer"
                      >
                        <div className="w-14 h-14 rounded-2xl bg-slate-950 text-white flex flex-col items-center justify-center shadow-md">
                          <span className="w-2.5 h-2.5 rounded-full bg-[#EE1C2E] mb-0.5" />
                          <span className="font-black text-xs tracking-wider">BLIK</span>
                        </div>
                        <div>
                          <h3 className="font-black text-xl text-slate-900 mb-1">Kod BLIK</h3>
                          <p className="text-xs text-slate-500">Szybka płatność 6-cyfrowym kodem z banku</p>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setCouponInput('');
                          setPaymentView('coupon');
                        }}
                        className="p-6 rounded-2xl border-2 border-slate-200 hover:border-amber-500 bg-slate-50 hover:bg-amber-50/40 text-left flex flex-col justify-between gap-4 transition cursor-pointer"
                      >
                        <div className="w-14 h-14 rounded-2xl bg-amber-500 text-slate-950 flex items-center justify-center shadow-md">
                          <TicketPercent className="w-7 h-7" />
                        </div>
                        <div>
                          <h3 className="font-black text-xl text-slate-900 mb-1">Kupon rabatowy</h3>
                          <p className="text-xs text-slate-500">Wpisz lub zeskanuj kod zniżkowy</p>
                        </div>
                      </button>
                    </div>
                  )}

                  {paymentView === 'card' && (
                    <div className="max-w-md mx-auto bg-slate-900 text-white rounded-3xl p-6 border-4 border-slate-800 text-center">
                      <div className="text-xs font-mono text-slate-400 mb-1">TERMINAL PŁATNICZY NFC</div>
                      <div className="text-3xl font-mono font-black text-emerald-400 mb-5">
                        {formatPrice(totals.finalTotal)}
                      </div>

                      {termStage === 'tap' && (
                        <div className="space-y-4">
                          <div
                            onClick={() => {
                              SoundFX.beep(1900, 0.12);
                              if (totals.finalTotal > 100) {
                                setTermStage('pin');
                              } else {
                                setTermStage('processing');
                                setTimeout(() => {
                                  SoundFX.successChord();
                                  finalizePaymentSuccess('KARTA ZBLIŻENIOWA');
                                }, 1400);
                              }
                            }}
                            className="w-20 h-20 rounded-full bg-blue-500/20 border-2 border-blue-400 flex items-center justify-center mx-auto cursor-pointer hover:bg-blue-500/30"
                          >
                            <Wifi className="w-9 h-9 text-blue-300 rotate-90" />
                          </div>
                          <p className="text-sm font-bold">Zbliż kartę lub telefon do czytnika</p>
                          <button
                            type="button"
                            onClick={() => {
                              SoundFX.beep(1900, 0.12);
                              if (totals.finalTotal > 100) {
                                setTermStage('pin');
                              } else {
                                setTermStage('processing');
                                setTimeout(() => {
                                  SoundFX.successChord();
                                  finalizePaymentSuccess('KARTA ZBLIŻENIOWA');
                                }, 1400);
                              }
                            }}
                            className="w-full py-3 rounded-xl bg-[#00539F] hover:bg-[#00407c] font-black text-sm cursor-pointer"
                          >
                            Przyłóż kartę zbliżeniowo
                          </button>
                        </div>
                      )}

                      {termStage === 'pin' && (
                        <div>
                          <p className="text-xs text-amber-300 font-bold mb-2">Wprowadź kod PIN karty</p>
                          <div className="bg-slate-950 rounded-xl py-2 font-mono text-2xl tracking-[0.4em] mb-3">
                            {'*'.repeat(termPinInput.length).padEnd(4, '_')}
                          </div>
                          <div className="grid grid-cols-3 gap-1.5 max-w-[220px] mx-auto">
                            {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'OK'].map((k) => (
                              <button
                                key={k}
                                type="button"
                                onClick={() => {
                                  if (k === 'C') setTermPinInput('');
                                  else if (k === 'OK') {
                                    if (termPinInput.length === 4) {
                                      setTermStage('processing');
                                      setTimeout(() => {
                                        SoundFX.successChord();
                                        finalizePaymentSuccess('KARTA CHIP & PIN');
                                      }, 1400);
                                    }
                                  } else if (termPinInput.length < 4) {
                                    setTermPinInput((p) => p + k);
                                  }
                                }}
                                className="py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 font-bold text-sm cursor-pointer"
                              >
                                {k}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {termStage === 'processing' && (
                        <div className="py-6">
                          <div className="w-10 h-10 border-4 border-emerald-400 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                          <p className="text-sm font-bold text-emerald-300">Autoryzacja transakcji...</p>
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() => setPaymentView('methods')}
                        className="mt-5 text-xs text-slate-400 hover:text-white underline cursor-pointer"
                      >
                        Zmień metodę płatności
                      </button>
                    </div>
                  )}

                  {paymentView === 'blik' && (
                    <div className="max-w-md mx-auto text-center">
                      {blikStage === 'input' ? (
                        <div className="bg-slate-50 border-2 border-slate-200 rounded-3xl p-6">
                          <div className="text-xs font-bold text-slate-500 mb-2">
                            Ważność kodu: <span className="font-mono text-[#EE1C2E]">{blikSecondsLeft}s</span>
                          </div>
                          <div className="bg-white border-2 border-slate-300 rounded-2xl py-3 font-mono text-3xl font-black tracking-[0.35em] mb-4">
                            {blikInput.padEnd(6, '•').slice(0, 3)} {blikInput.padEnd(6, '•').slice(3, 6)}
                          </div>
                          <div className="grid grid-cols-3 gap-2 max-w-xs mx-auto mb-4">
                            {['1', '2', '3', '4', '5', '6', '7', '8', '9', '←', '0', 'OK'].map((k) => (
                              <button
                                key={k}
                                type="button"
                                onClick={() => {
                                  if (k === '←') setBlikInput((b) => b.slice(0, -1));
                                  else if (k === 'OK') {
                                    if (blikInput.length === 6) setBlikStage('confirm');
                                  } else if (blikInput.length < 6) {
                                    setBlikInput((b) => b + k);
                                  }
                                }}
                                className={`py-3 rounded-xl font-black text-lg cursor-pointer ${
                                  k === 'OK'
                                    ? 'bg-[#EE1C2E] text-white'
                                    : 'bg-white border border-slate-300 text-slate-900'
                                }`}
                              >
                                {k}
                              </button>
                            ))}
                          </div>
                          <button
                            type="button"
                            onClick={() => setPaymentView('methods')}
                            className="text-xs font-bold text-slate-500 underline cursor-pointer"
                          >
                            Zmień metodę płatności
                          </button>
                        </div>
                      ) : (
                        <div className="bg-slate-900 text-white rounded-3xl p-6 space-y-4">
                          <Smartphone className="w-12 h-12 text-[#EE1C2E] mx-auto animate-bounce" />
                          <h4 className="font-black text-xl">Potwierdź płatność BLIK w telefonie</h4>
                          <button
                            type="button"
                            onClick={() => {
                              SoundFX.successChord();
                              finalizePaymentSuccess('PŁATNOŚĆ BLIK');
                            }}
                            className="w-full py-3.5 rounded-xl bg-[#007A33] font-black text-sm cursor-pointer"
                          >
                            Zatwierdź w aplikacji banku
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {paymentView === 'coupon' && (
                    <div className="max-w-md mx-auto bg-amber-50 border-2 border-amber-200 rounded-3xl p-6 text-center space-y-4">
                      <h4 className="font-black text-xl">Kupon rabatowy</h4>
                      <div className="flex justify-center gap-2">
                        {Object.values(COUPONS_DB).map((c) => (
                          <button
                            key={c.code}
                            type="button"
                            onClick={() => setCouponInput(c.code)}
                            className="px-2.5 py-1 rounded-lg bg-white border border-amber-300 font-mono text-xs font-bold cursor-pointer"
                          >
                            {c.code}
                          </button>
                        ))}
                      </div>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={couponInput}
                          onChange={(e) => setCouponInput(e.target.value)}
                          placeholder="WPISZ KOD..."
                          className="flex-1 bg-white border-2 border-amber-300 rounded-xl px-4 py-2.5 font-mono font-black uppercase text-center"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const found = COUPONS_DB[couponInput.trim().toUpperCase()];
                            if (found) {
                              setAppliedCoupon(found);
                              SoundFX.successChord();
                              setPaymentView('methods');
                              showToast(`Naliczono rabat ${found.code}`, 'success');
                            } else {
                              SoundFX.errorBeep();
                              showToast('Nieprawidłowy kod kuponu', 'error');
                            }
                          }}
                          className="px-5 py-2.5 rounded-xl bg-amber-500 font-black text-sm cursor-pointer"
                        >
                          Zastosuj
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => setPaymentView('methods')}
                        className="text-xs font-bold text-slate-600 underline cursor-pointer"
                      >
                        Wróć
                      </button>
                    </div>
                  )}

                  {paymentView === 'receipt' && lastReceiptData && (
                    <div className="max-w-md mx-auto bg-slate-50 border-2 border-slate-200 rounded-2xl p-6 text-center space-y-4">
                      <CheckCircle2 className="w-14 h-14 text-[#007A33] mx-auto" />
                      <h3 className="font-black text-2xl text-slate-900">Dziękujemy za zakupy!</h3>
                      <p className="text-xs text-slate-500">
                        Zapłacono: <strong className="font-mono text-slate-900">{formatPrice(lastReceiptData.totalPaid)}</strong> ({lastReceiptData.methodLabel})
                      </p>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => showToast('Wydrukowano kopię paragonu', 'success')}
                          className="flex-1 py-3 rounded-xl bg-white border border-slate-300 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Printer className="w-4 h-4" />
                          <span>Drukuj paragon</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => resetCurrentTransaction(true)}
                          className="flex-1 py-3 rounded-xl bg-[#00539F] text-white font-black text-xs cursor-pointer"
                        >
                          Zakończ ({fiscalCountdown}s)
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* =================================================================== */}
      {/* WIDOK B: LOKALNY TRYB ASYSTENTA (NA TEJ SAMEJ KASIE)                 */}
      {/* =================================================================== */}
      {terminalMode === 'assistant' && (
        <div className="h-full w-full flex flex-col bg-slate-100">
          {/* GÓRNY PASEK STATUSU TRYBU ASYSTENTA */}
          <header className="bg-slate-950 text-white px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3 border-b-4 border-amber-500 shadow-lg shrink-0">
            <div className="flex items-center gap-3">
              <div className="bg-amber-500 text-slate-950 px-3 py-1.5 rounded-xl font-black text-xs sm:text-sm flex items-center gap-2">
                <ShieldCheck className="w-5 h-5" />
                <span>TRYB ASYSTENTA — {LANE_NUMBER} — Pracownik: {STAFF_BADGE_ID}</span>
              </div>

              <div className="flex bg-slate-900 p-1 rounded-xl border border-slate-700">
                <button
                  type="button"
                  onClick={() => setAssistantView('pos_service')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-black transition cursor-pointer ${
                    assistantView === 'pos_service'
                      ? 'bg-amber-500 text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  Obsługa Paragonu i Blokad
                </button>
                <button
                  type="button"
                  onClick={() => setAssistantView('catalog_json')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-black transition cursor-pointer ${
                    assistantView === 'catalog_json'
                      ? 'bg-amber-500 text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  Baza Produktów / Plik .JSON
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={returnToCustomerMode}
              className="bg-[#007A33] hover:bg-[#006329] text-white font-black px-5 py-2.5 rounded-xl text-xs sm:text-sm flex items-center gap-2 shadow-md border-b-2 border-[#004d20] cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Wróć do trybu klienta / Wyloguj</span>
            </button>
          </header>

          {/* BANER AKTYWNEGO ALERTU U GÓRY EKRANU ASYSTENTA */}
          {(needs18PlusVerification || weightMismatchLock || unknownBarcodeLock || helpRequested) && (
            <div className="bg-[#EE1C2E] text-white px-5 py-3 flex flex-wrap items-center justify-between gap-3 shadow-md shrink-0">
              <div className="flex items-center gap-3">
                <AlertTriangle className="w-6 h-6 shrink-0" />
                <div className="text-xs sm:text-sm font-black">
                  {weightMismatchLock && (
                    <span>
                      AKTYWNA BLOKADA: Niezgodność wagi w strefie pakowania — {weightMismatchLock.product.names.pl} (Oczekiwana: {weightMismatchLock.expectedG}g, Odczytana: {weightMismatchLock.actualG}g, Różnica: {weightMismatchLock.diffG > 0 ? `+${weightMismatchLock.diffG}` : weightMismatchLock.diffG}g)
                    </span>
                  )}
                  {!weightMismatchLock && unknownBarcodeLock && (
                    <span>
                      AKTYWNA BLOKADA: Zeskanowano nieznany kod kreskowy — <span className="font-mono bg-black/25 px-2 py-0.5 rounded">{unknownBarcodeLock.code}</span> (godz. {unknownBarcodeLock.time})
                    </span>
                  )}
                  {!weightMismatchLock && !unknownBarcodeLock && needs18PlusVerification && (
                    <span>AKTYWNA BLOKADA: Wymagana weryfikacja wieku klienta (18+)</span>
                  )}
                  {!weightMismatchLock && !unknownBarcodeLock && !needs18PlusVerification && helpRequested && (
                    <span>AKTYWNY ALERT: Klient wezwał pomoc na stanowisku {LANE_NUMBER}</span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2">
                {weightMismatchLock && (
                  <>
                    <button
                      type="button"
                      onClick={assistantResolveWeight}
                      className="px-4 py-2 rounded-xl bg-white text-[#007A33] font-black text-xs shadow-sm cursor-pointer"
                    >
                      Akceptuj wagę i odblokuj
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setWeightMismatchLock(null);
                        showToast('Odrzucono skan produktu', 'success');
                      }}
                      className="px-3 py-2 rounded-xl bg-black/30 text-white font-bold text-xs cursor-pointer"
                    >
                      Odrzuć skan
                    </button>
                  </>
                )}
                {unknownBarcodeLock && (
                  <>
                    <button
                      type="button"
                      onClick={assistantClearUnknownBarcode}
                      className="px-4 py-2 rounded-xl bg-white text-[#007A33] font-black text-xs shadow-sm cursor-pointer"
                    >
                      Odblokuj kasę
                    </button>
                    <button
                      type="button"
                      onClick={assistantAddUnknownBarcodeToCatalog}
                      className="px-3.5 py-2 rounded-xl bg-slate-950 text-amber-300 font-black text-xs shadow-sm cursor-pointer"
                    >
                      Dodaj kod do bazy
                    </button>
                  </>
                )}
                {needs18PlusVerification && (
                  <button
                    type="button"
                    onClick={assistantApproveAge}
                    className="px-4 py-2 rounded-xl bg-white text-[#007A33] font-black text-xs shadow-sm cursor-pointer"
                  >
                    Zatwierdź wiek i odblokuj
                  </button>
                )}
                {helpRequested && (
                  <button
                    type="button"
                    onClick={assistantClearHelp}
                    className="px-4 py-2 rounded-xl bg-white text-slate-950 font-black text-xs shadow-sm cursor-pointer"
                  >
                    Zamknij wezwanie pomocy
                  </button>
                )}
              </div>
            </div>
          )}

          {assistantView === 'pos_service' ? (
            /* GŁÓWNY EKRAN SERWISOWY ASYSTENTA */
            <div className="flex-1 flex flex-col lg:flex-row gap-4 p-4 overflow-hidden">
              {/* LEWA / CENTRALNA CZĘŚĆ: SZCZEGÓŁOWY PARAGON SERWISOWY */}
              <div className="w-full lg:w-[52%] bg-white rounded-2xl border border-slate-300 shadow-sm flex flex-col h-full overflow-hidden">
                <div className="px-4 py-3 bg-slate-900 text-white flex items-center justify-between shrink-0">
                  <span className="font-black text-sm flex items-center gap-2">
                    <Receipt className="w-4 h-4 text-amber-400" />
                    <span>Szczegółowy paragon serwisowy (kliknij wiersz, aby zaznaczyć)</span>
                  </span>
                  <span className="text-xs font-mono bg-slate-800 px-2.5 py-1 rounded-lg">
                    {cart.length} poz.
                  </span>
                </div>

                <div className="flex-1 overflow-y-auto divide-y divide-slate-200">
                  {cart.length === 0 ? (
                    <div className="h-full flex items-center justify-center text-slate-400 text-sm font-bold p-8">
                      Brak pozycji na bieżącym paragonie
                    </div>
                  ) : (
                    cart.map((item) => {
                      const isSelected = selectedCartItem?.uid === item.uid;
                      const lineTotal = item.isWeighted
                        ? item.price * item.weightKg
                        : item.price * item.qty;
                      return (
                        <div
                          key={item.uid}
                          onClick={() => setSelectedCartUid(item.uid)}
                          className={`p-3.5 cursor-pointer transition flex items-center justify-between gap-3 ${
                            isSelected
                              ? 'bg-amber-50 border-l-4 border-amber-500'
                              : 'bg-white hover:bg-slate-50'
                          }`}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <span className="text-xl">{item.icon}</span>
                              <span className="font-black text-sm text-slate-900 truncate">
                                {item.names.pl}
                              </span>
                              {item.is18Plus && (
                                <span
                                  className={`text-[10px] font-black px-1.5 py-0.5 rounded ${
                                    ageVerified18Plus
                                      ? 'bg-emerald-100 text-emerald-800'
                                      : 'bg-[#EE1C2E] text-white'
                                  }`}
                                >
                                  18+ {ageVerified18Plus ? 'OK' : 'WYMAGA'}
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] font-mono text-slate-500 mt-1">
                              PLU/EAN: <strong>{item.barcode}</strong> • Cena: {formatPrice(item.price)}/{item.unit} • VAT {item.vat}% • Waga: {item.weightStatus || 'OK'}
                            </div>
                          </div>

                          <div className="text-right shrink-0">
                            <div className="text-xs font-mono font-bold text-[#00539F]">
                              {item.isWeighted
                                ? `${item.weightKg.toFixed(3)} kg`
                                : `${item.qty} ${item.unit}`}
                            </div>
                            <div className="font-mono font-black text-base text-slate-950">
                              {formatPrice(lineTotal)}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Podsumowanie kwot serwisowych */}
                <div className="bg-slate-50 border-t border-slate-300 p-4 space-y-1 text-xs shrink-0">
                  <div className="flex justify-between text-slate-600">
                    <span>Wartość przed rabatami:</span>
                    <span className="font-mono font-bold">{formatPrice(totals.subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-emerald-700">
                    <span>Rabaty / Clubcard {clubcardNumber ? `(${clubcardNumber})` : ''}:</span>
                    <span className="font-mono font-bold">-{formatPrice(totals.totalDiscount)}</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>W tym podatek VAT:</span>
                    <span className="font-mono">{formatPrice(totals.totalVat)}</span>
                  </div>
                  <div className="flex justify-between text-lg font-black text-slate-950 pt-2 border-t border-slate-200">
                    <span>SUMA DO ZAPŁATY:</span>
                    <span className="font-mono text-[#00539F]">{formatPrice(totals.finalTotal)}</span>
                  </div>
                </div>
              </div>

              {/* PRAWA CZĘŚĆ: PANEL NARZĘDZI ASYSTENTA (SIATKA DUŻYCH PRZYCISKÓW) */}
              <div className="w-full lg:w-[48%] overflow-y-auto space-y-3 pr-1">
                {/* Grupa 1: Korekty paragonu */}
                <div className="bg-white rounded-2xl border border-slate-300 p-3.5">
                  <div className="text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2.5">
                    1. Korekty paragonu
                  </div>
                  <div className="grid grid-cols-3 gap-2.5">
                    <button
                      type="button"
                      disabled={!selectedCartItem}
                      onClick={assistantRemoveSelectedItem}
                      className="p-3 rounded-xl bg-rose-50 hover:bg-rose-100 disabled:opacity-40 border-2 border-rose-200 text-[#EE1C2E] font-black text-xs flex flex-col items-center justify-center text-center gap-1.5 cursor-pointer"
                    >
                      <Trash2 className="w-5 h-5" />
                      <span>Usuń zaznaczoną pozycję</span>
                    </button>

                    <button
                      type="button"
                      disabled={!selectedCartItem || selectedCartItem.isWeighted}
                      onClick={() => {
                        if (selectedCartItem) {
                          setToolInputVal(String(selectedCartItem.qty));
                          setAssistantToolModal('change_qty');
                        }
                      }}
                      className="p-3 rounded-xl bg-blue-50 hover:bg-blue-100 disabled:opacity-40 border-2 border-blue-200 text-[#00539F] font-black text-xs flex flex-col items-center justify-center text-center gap-1.5 cursor-pointer"
                    >
                      <Hash className="w-5 h-5" />
                      <span>Zmień ilość</span>
                    </button>

                    <button
                      type="button"
                      disabled={cart.length === 0}
                      onClick={() => setAssistantToolModal('cancel_receipt')}
                      className="p-3 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-white font-black text-xs flex flex-col items-center justify-center text-center gap-1.5 cursor-pointer"
                    >
                      <RotateCcw className="w-5 h-5 text-rose-400" />
                      <span>Anuluj cały paragon</span>
                    </button>
                  </div>
                </div>

                {/* Grupa 2: Weryfikacje i waga */}
                <div className="bg-white rounded-2xl border border-slate-300 p-3.5">
                  <div className="text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2.5">
                    2. Weryfikacje i waga
                  </div>
                  <div className="grid grid-cols-3 gap-2.5">
                    <button
                      type="button"
                      onClick={assistantApproveAge}
                      className="p-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 border-2 border-emerald-300 text-[#007A33] font-black text-xs flex flex-col items-center justify-center text-center gap-1.5 cursor-pointer"
                    >
                      <BadgeCheck className="w-5 h-5" />
                      <span>Zatwierdź wiek</span>
                    </button>

                    <button
                      type="button"
                      onClick={assistantTareScale}
                      className="p-3 rounded-xl bg-amber-50 hover:bg-amber-100 border-2 border-amber-300 text-amber-900 font-black text-xs flex flex-col items-center justify-center text-center gap-1.5 cursor-pointer"
                    >
                      <Scale className="w-5 h-5" />
                      <span>Zignoruj błąd wagi / Taruj wagę</span>
                    </button>

                    <button
                      type="button"
                      onClick={assistantAddBag}
                      className="p-3 rounded-xl bg-slate-50 hover:bg-slate-100 border-2 border-slate-200 text-slate-900 font-black text-xs flex flex-col items-center justify-center text-center gap-1.5 cursor-pointer"
                    >
                      <ShoppingBag className="w-5 h-5 text-[#00539F]" />
                      <span>Dodaj torbę / opakowanie</span>
                    </button>
                  </div>
                </div>

                {/* Grupa 3: Wsparcie sprzedaży */}
                <div className="bg-white rounded-2xl border border-slate-300 p-3.5">
                  <div className="text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2.5">
                    3. Wsparcie sprzedaży
                  </div>
                  <div className="grid grid-cols-3 gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        setToolInputVal('');
                        setAssistantToolModal('manual_plu');
                      }}
                      className="p-3 rounded-xl bg-blue-50 hover:bg-blue-100 border-2 border-blue-200 text-[#00539F] font-black text-xs flex flex-col items-center justify-center text-center gap-1.5 cursor-pointer"
                    >
                      <ScanBarcode className="w-5 h-5" />
                      <span>Wprowadź kod ręcznie / PLU</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setToolInputVal('');
                        setAssistantToolModal('coupon');
                      }}
                      className="p-3 rounded-xl bg-amber-50 hover:bg-amber-100 border-2 border-amber-200 text-amber-900 font-black text-xs flex flex-col items-center justify-center text-center gap-1.5 cursor-pointer"
                    >
                      <TicketPercent className="w-5 h-5" />
                      <span>Dodaj rabat / kupon</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setToolInputVal(clubcardNumber);
                        setAssistantToolModal('clubcard');
                      }}
                      className="p-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 border-2 border-emerald-200 text-[#007A33] font-black text-xs flex flex-col items-center justify-center text-center gap-1.5 cursor-pointer"
                    >
                      <Award className="w-5 h-5" />
                      <span>Dodaj kartę lojalnościową</span>
                    </button>
                  </div>
                </div>

                {/* Grupa 4: Obsługa techniczna */}
                <div className="bg-white rounded-2xl border border-slate-300 p-3.5">
                  <div className="text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2.5">
                    4. Obsługa techniczna
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        if (lastReceiptData) {
                          SoundFX.beep(1600, 0.08);
                          showToast(
                            `Ponowny wydruk paragonu (${formatPrice(lastReceiptData.totalPaid)})`,
                            'success'
                          );
                        } else {
                          SoundFX.errorBeep();
                          showToast('Brak zakończonego paragonu do wydruku', 'error');
                        }
                      }}
                      className="p-3 rounded-xl bg-slate-50 hover:bg-slate-100 border-2 border-slate-200 text-slate-900 font-black text-xs flex flex-col items-center justify-center text-center gap-1.5 cursor-pointer"
                    >
                      <Printer className="w-5 h-5 text-[#00539F]" />
                      <span>Drukuj ponownie paragon</span>
                    </button>

                    <button
                      type="button"
                      onClick={assistantSuspendOrRestoreTx}
                      className={`p-3 rounded-xl border-2 font-black text-xs flex flex-col items-center justify-center text-center gap-1.5 cursor-pointer ${
                        suspendedTransaction
                          ? 'bg-amber-100 border-amber-400 text-amber-950'
                          : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-900'
                      }`}
                    >
                      {suspendedTransaction ? (
                        <PlayCircle className="w-5 h-5 text-amber-700" />
                      ) : (
                        <PauseCircle className="w-5 h-5 text-[#00539F]" />
                      )}
                      <span>
                        {suspendedTransaction
                          ? `Odzyskaj transakcję (${suspendedTransaction.cart.length} poz.)`
                          : 'Zawieś / Odzyskaj transakcję'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setWeightCheckEnabled((prev) => {
                          const next = !prev;
                          SoundFX.beep(1500, 0.08);
                          showToast(
                            next
                              ? 'Kontrola wagi strefy pakowania: WŁĄCZONA'
                              : 'Kontrola wagi strefy pakowania: WYŁĄCZONA',
                            'success'
                          );
                          return next;
                        });
                      }}
                      className={`p-3 rounded-xl border-2 font-black text-xs flex flex-col items-center justify-center text-center gap-1.5 cursor-pointer ${
                        weightCheckEnabled
                          ? 'bg-emerald-50 border-emerald-300 text-[#007A33]'
                          : 'bg-amber-50 border-amber-300 text-amber-900'
                      }`}
                    >
                      <Scale className="w-5 h-5" />
                      <span>Waga kontrolna: {weightCheckEnabled ? 'WŁĄCZONA' : 'WYŁĄCZONA'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setVoiceEnabled((prev) => {
                          const next = !prev;
                          if (!next && typeof window !== 'undefined' && 'speechSynthesis' in window) {
                            window.speechSynthesis.cancel();
                          }
                          SoundFX.beep(1500, 0.08);
                          showToast(
                            next ? 'Lektor głosowy TTS: WŁĄCZONY' : 'Lektor głosowy TTS: WYŁĄCZONY',
                            'success'
                          );
                          return next;
                        });
                      }}
                      className={`p-3 rounded-xl border-2 font-black text-xs flex flex-col items-center justify-center text-center gap-1.5 cursor-pointer ${
                        voiceEnabled
                          ? 'bg-blue-50 border-blue-200 text-[#00539F]'
                          : 'bg-slate-100 border-slate-300 text-slate-500'
                      }`}
                    >
                      {voiceEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
                      <span>Lektor TTS: {voiceEnabled ? 'WŁĄCZONY' : 'WYŁĄCZONY'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setAssistantToolModal('device_status')}
                      className="p-3 rounded-xl bg-slate-50 hover:bg-slate-100 border-2 border-slate-200 text-slate-900 font-black text-xs flex flex-col items-center justify-center text-center gap-1.5 cursor-pointer"
                    >
                      <Activity className="w-5 h-5 text-[#007A33]" />
                      <span>Status urządzeń / Drukarka</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        SoundFX.errorBeep();
                        setIsRegisterClosed(true);
                        setTerminalMode('customer');
                        setAssistantToolModal(null);
                      }}
                      className="p-3 rounded-xl bg-rose-50 hover:bg-rose-100 border-2 border-rose-300 text-[#EE1C2E] font-black text-xs flex flex-col items-center justify-center text-center gap-1.5 cursor-pointer"
                    >
                      <Lock className="w-5 h-5" />
                      <span>Zamknij kasę</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* ZAKŁADKA ZARZĄDZANIA BAZĄ PRODUKTÓW, KATEGORIAMI I PLIKIEM JSON */
            <div className="flex-1 overflow-y-auto p-4 grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-5 space-y-3">
                <div className="bg-white rounded-2xl border border-slate-300 p-4 flex flex-wrap items-center justify-between gap-2">
                  <input
                    ref={fileImportInputRef}
                    type="file"
                    accept=".json,application/json"
                    onChange={handleImportConfigFile}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={handleExportConfigFile}
                    className="flex-1 py-2.5 px-3 rounded-xl bg-[#00539F] text-white font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>Zapisz bazę do .JSON</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => fileImportInputRef.current?.click()}
                    className="flex-1 py-2.5 px-3 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Upload className="w-4 h-4" />
                    <span>Wczytaj z pliku .JSON</span>
                  </button>
                </div>

                {/* ZARZĄDZANIE KATEGORIAMI */}
                <div className="bg-white rounded-2xl border border-slate-300 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="font-black text-sm text-[#00539F]">
                      {editingCategoryId ? 'Edytuj kategorię' : 'Kategorie produktów'}
                    </h4>
                    {editingCategoryId && (
                      <button
                        type="button"
                        onClick={resetCategoryForm}
                        className="text-[11px] font-bold text-slate-500 hover:text-slate-800 underline cursor-pointer"
                      >
                        Anuluj
                      </button>
                    )}
                  </div>

                  <form onSubmit={handleSaveCategory} className="grid grid-cols-12 gap-2 text-xs">
                    <input
                      type="text"
                      value={catIconInput}
                      onChange={(e) => setCatIconInput(e.target.value)}
                      maxLength={4}
                      placeholder="🏷️"
                      className="col-span-2 border border-slate-300 rounded-xl px-2 py-2 text-center text-base"
                    />
                    <input
                      type="text"
                      required
                      value={catNameInput}
                      onChange={(e) => setCatNameInput(e.target.value)}
                      placeholder="Nazwa kategorii..."
                      className="col-span-7 border border-slate-300 rounded-xl px-3 py-2 font-bold"
                    />
                    <button
                      type="submit"
                      className="col-span-3 py-2 rounded-xl bg-[#00539F] hover:bg-[#00407c] text-white font-black cursor-pointer"
                    >
                      {editingCategoryId ? 'Zapisz' : 'Dodaj'}
                    </button>
                  </form>

                  <div className="max-h-36 overflow-y-auto space-y-1.5 pr-1">
                    {categories.map((cat) => (
                      <div
                        key={cat.id}
                        className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 flex items-center justify-between text-xs"
                      >
                        <span className="font-extrabold text-slate-800">
                          {cat.icon} {cat.names.pl}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => startEditCategory(cat)}
                            className="px-2 py-1 rounded-lg bg-white border border-slate-300 font-bold text-[#00539F] cursor-pointer"
                          >
                            Edytuj
                          </button>
                          {cat.id !== 'all' && (
                            <button
                              type="button"
                              onClick={() => handleDeleteCategory(cat.id)}
                              className="px-2 py-1 rounded-lg bg-rose-50 border border-rose-200 font-bold text-[#EE1C2E] cursor-pointer"
                            >
                              Usuń
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-300 p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-black text-sm text-[#00539F]">
                      {editingProductId ? 'Edytuj produkt' : 'Dodaj nowy produkt do bazy'}
                    </h4>
                    {editingProductId && (
                      <button
                        type="button"
                        onClick={resetProductForm}
                        className="text-[11px] font-bold text-slate-500 hover:text-slate-800 underline cursor-pointer"
                      >
                        Anuluj
                      </button>
                    )}
                  </div>
                  <form onSubmit={handleSaveProduct} className="space-y-2.5 text-xs">
                    <div className="grid grid-cols-4 gap-2">
                      <input
                        type="text"
                        required
                        value={prodName}
                        onChange={(e) => setProdName(e.target.value)}
                        placeholder="Nazwa produktu *"
                        className="col-span-3 border border-slate-300 rounded-xl px-3 py-2 font-bold"
                      />
                      <input
                        type="text"
                        value={prodIcon}
                        onChange={(e) => setProdIcon(e.target.value)}
                        className="border border-slate-300 rounded-xl px-2 py-2 text-center text-base"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        required
                        value={prodBarcode}
                        onChange={(e) => setProdBarcode(e.target.value)}
                        placeholder="Kod EAN / PLU *"
                        className="border border-slate-300 rounded-xl px-3 py-2 font-mono font-bold"
                      />
                      <input
                        type="number"
                        step="0.01"
                        required
                        value={prodPrice}
                        onChange={(e) => setProdPrice(e.target.value)}
                        placeholder="Cena PLN *"
                        className="border border-slate-300 rounded-xl px-3 py-2 font-mono font-bold"
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <select
                        value={prodPriceType}
                        onChange={(e) => setProdPriceType(e.target.value)}
                        className="border border-slate-300 rounded-xl px-2 py-2 font-bold"
                      >
                        <option value="piece">Sztuka</option>
                        <option value="weight">Waga (kg)</option>
                        <option value="pack">Opakowanie</option>
                      </select>
                      <input
                        type="number"
                        disabled={prodPriceType === 'weight'}
                        value={prodPriceType === 'weight' ? '' : prodExpectedWeight}
                        onChange={(e) => setProdExpectedWeight(e.target.value)}
                        placeholder="Waga ocz. [g]"
                        className="border border-slate-300 rounded-xl px-2 py-2 font-mono font-bold"
                      />
                      <select
                        value={prodCategory}
                        onChange={(e) => setProdCategory(e.target.value)}
                        className="border border-slate-300 rounded-xl px-2 py-2 font-bold"
                      >
                        {categories
                          .filter((c) => c.id !== 'all')
                          .map((cat) => (
                            <option key={cat.id} value={cat.id}>
                              {cat.icon} {cat.names.pl}
                            </option>
                          ))}
                      </select>
                    </div>
                    <div className="flex gap-4 pt-1">
                      <label className="flex items-center gap-1.5 font-bold">
                        <input
                          type="checkbox"
                          checked={prodIs18Plus}
                          onChange={(e) => setProdIs18Plus(e.target.checked)}
                        />
                        <span>Wiek 18+</span>
                      </label>
                      <label className="flex items-center gap-1.5 font-bold">
                        <input
                          type="checkbox"
                          checked={prodShowInBrowser}
                          onChange={(e) => setProdShowInBrowser(e.target.checked)}
                        />
                        <span>W katalogu bez kodu</span>
                      </label>
                    </div>
                    <button
                      type="submit"
                      className="w-full py-2.5 rounded-xl bg-[#007A33] text-white font-black cursor-pointer"
                    >
                      {editingProductId ? 'Zapisz zmiany' : 'Dodaj produkt'}
                    </button>
                  </form>
                </div>
              </div>

              <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-300 p-4 flex flex-col">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-black text-sm text-[#00539F]">
                    Baza artykułów ({filteredAdminProducts.length})
                  </h4>
                  <input
                    type="text"
                    value={adminSearchQuery}
                    onChange={(e) => setAdminSearchQuery(e.target.value)}
                    placeholder="Szukaj nazwy lub PLU..."
                    className="border border-slate-300 rounded-xl px-3 py-1.5 text-xs font-bold"
                  />
                </div>
                <div className="flex-1 overflow-y-auto space-y-2">
                  {filteredAdminProducts.map((p) => (
                    <div
                      key={p.id}
                      className="bg-slate-50 border border-slate-200 rounded-xl p-2.5 flex items-center justify-between text-xs"
                    >
                      <div>
                        <span className="font-extrabold">
                          {p.icon} {p.names.pl}
                        </span>{' '}
                        <span className="font-mono text-slate-500">
                          (PLU: {p.barcode} • {formatPrice(p.price)})
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => startEditProduct(p)}
                          className="px-2.5 py-1 rounded-lg bg-white border border-slate-300 font-bold text-[#00539F] cursor-pointer"
                        >
                          Edytuj
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteProduct(p.id)}
                          className="px-2.5 py-1 rounded-lg bg-rose-50 border border-rose-200 font-bold text-[#EE1C2E] cursor-pointer"
                        >
                          Usuń
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* =================================================================== */}
      {/* MODALE POMOCNICZE                                                   */}
      {/* =================================================================== */}

      {/* 1. Katalog produktów bez kodu (Tryb Klienta) */}
      {isCatalogOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6">
          <div className="bg-white rounded-3xl max-w-5xl w-full h-[88vh] flex flex-col overflow-hidden shadow-2xl border-2 border-[#00539F]">
            <div className="bg-[#00539F] text-white px-6 py-4 flex items-center justify-between border-b-4 border-[#EE1C2E] shrink-0">
              <h3 className="font-black text-xl">Wyszukaj produkt bez kodu</h3>
              <button
                type="button"
                onClick={() => setIsCatalogOpen(false)}
                className="px-4 py-2 rounded-xl bg-[#003b73] hover:bg-[#002c57] font-black text-sm flex items-center gap-2 cursor-pointer"
              >
                <X className="w-4 h-4" />
                <span>Zamknij</span>
              </button>
            </div>

            <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 shrink-0">
              <div className="flex gap-2 overflow-x-auto pb-1">
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`px-4 py-2.5 rounded-xl font-black text-xs sm:text-sm flex items-center gap-2 shrink-0 cursor-pointer ${
                      selectedCategory === cat.id
                        ? 'bg-[#00539F] text-white shadow-sm'
                        : 'bg-white border border-slate-300 text-slate-700 hover:bg-blue-50'
                    }`}
                  >
                    <span>{cat.icon}</span>
                    <span>{cat.names[language]}</span>
                  </button>
                ))}
              </div>

              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={catalogSearch}
                  onChange={(e) => setCatalogSearch(e.target.value)}
                  placeholder="Szukaj lub kod PLU..."
                  className="w-full bg-white border-2 border-slate-300 rounded-xl pl-9 pr-3 py-2 text-xs font-bold outline-none focus:border-[#00539F]"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 grid grid-cols-2 sm:grid-cols-4 gap-3 content-start">
              {visibleCatalogProducts.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleCustomerProductSelect(p)}
                  className="bg-slate-50 hover:bg-blue-50 border-2 border-slate-200 hover:border-[#00539F] rounded-2xl p-4 flex flex-col items-center text-center transition cursor-pointer"
                >
                  <span className="text-4xl mb-2">{p.icon}</span>
                  <span className="font-black text-sm text-slate-900 mb-1">{p.names[language]}</span>
                  <span className="text-xs font-mono font-extrabold text-[#00539F] bg-white px-2.5 py-1 rounded-lg border border-slate-200">
                    {formatPrice(p.price)} / {p.unit}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 2. Waga elektroniczna dla produktów luzem / warzyw (brak X anulowania) */}
      {scalingProduct && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border-2 border-[#00539F]">
            <div className="bg-[#00539F] text-white px-6 py-4 flex items-center justify-between border-b-4 border-[#EE1C2E]">
              <span className="font-black text-sm flex items-center gap-2">
                <Scale className="w-5 h-5" />
                <span>Ważenie produktu</span>
              </span>
              <span className="text-[11px] font-mono bg-[#003b73] px-2.5 py-1 rounded-lg text-blue-100 font-bold">
                WAGA KONTROLNA
              </span>
            </div>
            <div className="p-6 text-center">
              <div className="text-5xl mb-2">{scalingProduct.icon}</div>
              <h3 className="text-2xl font-black mb-1">{scalingProduct.names[language]}</h3>
              <p className="text-sm text-slate-500 font-bold mb-4">
                {formatPrice(scalingProduct.price)} / kg
              </p>

              <div className="bg-slate-900 text-white rounded-2xl p-5 mb-5 grid grid-cols-2 gap-4">
                <div className="text-left">
                  <span className="text-[11px] uppercase text-slate-400 block">Masa netto</span>
                  <span className="text-2xl font-mono font-black text-emerald-400">
                    {currentScaleWeight.toFixed(3)} kg
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[11px] uppercase text-slate-400 block">Wartość</span>
                  <span className="text-2xl font-mono font-black text-white">
                    {formatPrice(currentScaleWeight * scalingProduct.price)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={triggerReweigh}
                className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs mb-3 cursor-pointer"
              >
                Zważ inną porcję
              </button>

              <button
                type="button"
                disabled={!scaleReady}
                onClick={() => {
                  const prod = scalingProduct;
                  const w = currentScaleWeight;
                  setScalingProduct(null);
                  commitItemToCart(prod, 1, w, `WAGA (${w.toFixed(3)}kg)`);
                }}
                className="w-full py-4 rounded-2xl bg-[#007A33] hover:bg-[#006329] disabled:bg-slate-200 text-white font-black text-base cursor-pointer"
              >
                Zatwierdź wagę
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. Kontrola wagi strefy pakowania po skanie (±6g - brak X anulowania, klawiatura ekranowa) */}
      {weightCheckProduct && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border-2 border-[#00539F]">
            <div className="bg-[#00539F] text-white px-6 py-4 flex items-center justify-between border-b-4 border-[#EE1C2E]">
              <span className="font-black text-sm flex items-center gap-2">
                <Scale className="w-5 h-5" />
                <span>Strefa pakowania — odczyt wagi</span>
              </span>
              <span className="text-[11px] font-mono bg-[#003b73] px-2.5 py-1 rounded-lg text-blue-100 font-bold">
                WYMAGANY ODCZYT
              </span>
            </div>
            <div className="p-6 text-center">
              <div className="text-4xl mb-1.5">{weightCheckProduct.icon}</div>
              <h3 className="text-xl font-black mb-1">{weightCheckProduct.names[language]}</h3>
              <p className="text-xs text-slate-500 mb-3">
                Odłóż produkt do strefy pakowania i wpisz odczyt z wagi kontrolnej [g].
              </p>

              <div className="bg-slate-100 border-2 border-[#00539F] rounded-2xl px-4 py-3 mb-3 flex items-center justify-between shadow-inner">
                <span className="text-xs font-black uppercase text-slate-400">Waga:</span>
                <span className="font-mono text-3xl font-black text-[#00539F]">
                  {weightCheckInput || '0'} <span className="text-base text-slate-500">g</span>
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 mb-3.5">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
                  <button
                    key={digit}
                    type="button"
                    onClick={() => handleBaggingWeightDigit(digit)}
                    className="py-3 rounded-xl bg-white hover:bg-blue-50 active:bg-blue-100 border-2 border-slate-200 hover:border-[#00539F] text-xl font-black text-slate-900 shadow-2xs transition cursor-pointer select-none"
                  >
                    {digit}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    SoundFX.beep(1100, 0.05);
                    setWeightCheckInput('');
                  }}
                  className="py-3 rounded-xl bg-rose-50 hover:bg-rose-100 border-2 border-rose-200 text-[#EE1C2E] font-black text-base transition cursor-pointer select-none"
                >
                  C
                </button>
                <button
                  type="button"
                  onClick={() => handleBaggingWeightDigit('0')}
                  className="py-3 rounded-xl bg-white hover:bg-blue-50 active:bg-blue-100 border-2 border-slate-200 hover:border-[#00539F] text-xl font-black text-slate-900 shadow-2xs transition cursor-pointer select-none"
                >
                  0
                </button>
                <button
                  type="button"
                  onClick={() => {
                    SoundFX.beep(1200, 0.05);
                    setWeightCheckInput((prev) => prev.slice(0, -1));
                  }}
                  className="py-3 rounded-xl bg-slate-100 hover:bg-slate-200 border-2 border-slate-300 text-slate-800 font-black text-base transition cursor-pointer select-none"
                >
                  ←
                </button>
              </div>

              <button
                type="button"
                disabled={!weightCheckInput || parseFloat(weightCheckInput) <= 0}
                onClick={submitBaggingWeight}
                className="w-full py-4 rounded-2xl bg-[#007A33] hover:bg-[#006329] disabled:bg-slate-200 disabled:text-slate-400 text-white font-black text-base transition cursor-pointer"
              >
                Zatwierdź odczyt wagi
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4. Modal Karty Lojalnościowej Clubcard (Tryb Klienta) */}
      {isClubcardModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border-2 border-[#00539F]">
            <div className="bg-[#00539F] text-white px-6 py-4 flex items-center justify-between border-b-4 border-[#EE1C2E]">
              <span className="font-black text-base flex items-center gap-2">
                <Award className="w-5 h-5" />
                <span>Karta Lojalnościowa Clubcard</span>
              </span>
              <button
                type="button"
                onClick={() => setIsClubcardModalOpen(false)}
                className="w-8 h-8 rounded-lg bg-[#003b73] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 text-center space-y-4">
              <p className="text-xs text-slate-600 font-semibold">
                Zeskanuj kartę Clubcard lub wpisz jej numer, aby naliczyć 5% rabatu na zakupy.
              </p>
              <input
                type="text"
                value={clubcardInput}
                onChange={(e) => setClubcardInput(e.target.value)}
                placeholder="Numer karty Clubcard..."
                className="w-full border-2 border-slate-300 rounded-xl px-4 py-3 text-center font-mono font-black text-lg"
              />
              <button
                type="button"
                onClick={() => {
                  if (clubcardInput.trim()) {
                    setClubcardNumber(clubcardInput.trim());
                    setIsClubcardModalOpen(false);
                    SoundFX.successChord();
                    showToast('Aktywowano kartę Clubcard (-5%)', 'success');
                  }
                }}
                className="w-full py-3.5 rounded-xl bg-[#007A33] hover:bg-[#006329] text-white font-black text-sm cursor-pointer"
              >
                Zatwierdź numer karty
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5. Modal autoryzacji lokalnej do Trybu Asystenta (wyłącznie klawiatura PIN) */}
      {isAuthModalOpen && (
        <div
          style={{ zIndex: 9999 }}
          className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border-2 border-slate-300">
            <div className="bg-slate-950 text-white px-6 py-4 flex items-center justify-between border-b-4 border-amber-500">
              <span className="font-black text-base flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-amber-400" />
                <span>Autoryzacja Trybu Asystenta • {LANE_NUMBER}</span>
              </span>
              <button
                type="button"
                onClick={() => setIsAuthModalOpen(false)}
                className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="text-center text-xs font-bold text-slate-500">
                WPROWADŹ 4-CYFROWY KOD PIN PRACOWNIKA (1234)
              </div>

              <ScreenPinPad
                pinValue={authPinInput}
                errorText={authPinError}
                onDigit={handleAuthPinDigit}
                onClear={() => {
                  setAuthPinInput('');
                  setAuthPinError('');
                }}
                onSubmit={() => {
                  if (authPinInput === STAFF_PIN) {
                    SoundFX.successChord();
                    setIsAuthModalOpen(false);
                    setTerminalMode('assistant');
                    setAssistantView('pos_service');
                  } else {
                    SoundFX.errorBeep();
                    setAuthPinError('Nieprawidłowy kod PIN!');
                    setAuthPinInput('');
                  }
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* 7. Podrzędne okna narzędzi w Lokalnym Trybie Asystenta */}
      {assistantToolModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border-2 border-slate-900">
            <div className="bg-slate-950 text-white px-5 py-4 flex items-center justify-between border-b-4 border-amber-500">
              <span className="font-black text-sm">
                {assistantToolModal === 'manual_plu' && 'Wprowadź kod ręcznie / PLU'}
                {assistantToolModal === 'change_qty' && 'Zmień ilość zaznaczonej pozycji'}
                {assistantToolModal === 'coupon' && 'Dodaj rabat / kupon serwisowy'}
                {assistantToolModal === 'clubcard' && 'Dodaj kartę lojalnościową klienta'}
                {assistantToolModal === 'cancel_receipt' && 'Potwierdzenie anulowania paragonu'}
                {assistantToolModal === 'device_status' && 'Status urządzeń i drukarki'}
              </span>
              <button
                type="button"
                onClick={() => setAssistantToolModal(null)}
                className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6">
              {assistantToolModal === 'manual_plu' && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    assistantAddByCode(toolInputVal);
                  }}
                  className="space-y-4"
                >
                  <input
                    type="text"
                    autoFocus
                    value={toolInputVal}
                    onChange={(e) => setToolInputVal(e.target.value)}
                    placeholder="Kod PLU lub EAN (np. 101, 201, 5908001)..."
                    className="w-full border-2 border-[#00539F] rounded-xl px-4 py-3 font-mono font-black text-lg text-center"
                  />
                  <div className="flex flex-wrap gap-1.5">
                    {products.slice(0, 6).map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setToolInputVal(p.barcode)}
                        className="text-[11px] font-mono bg-slate-100 hover:bg-blue-50 px-2.5 py-1 rounded-lg border border-slate-300 cursor-pointer"
                      >
                        {p.barcode} ({p.names.pl})
                      </button>
                    ))}
                  </div>
                  <button
                    type="submit"
                    className="w-full py-3.5 rounded-xl bg-[#007A33] text-white font-black text-sm cursor-pointer"
                  >
                    Dodaj pozycję do paragonu
                  </button>
                </form>
              )}

              {assistantToolModal === 'change_qty' && selectedCartItem && (
                <div className="space-y-4 text-center">
                  <div className="font-black text-base">{selectedCartItem.names.pl}</div>
                  <div className="flex items-center justify-center gap-4">
                    <button
                      type="button"
                      onClick={() =>
                        setToolInputVal((v) => String(Math.max(1, (parseInt(v, 10) || 1) - 1)))
                      }
                      className="w-12 h-12 rounded-xl bg-slate-200 font-black flex items-center justify-center cursor-pointer"
                    >
                      <Minus className="w-5 h-5" />
                    </button>
                    <input
                      type="number"
                      min="1"
                      value={toolInputVal}
                      onChange={(e) => setToolInputVal(e.target.value)}
                      className="w-24 border-2 border-[#00539F] rounded-xl py-2.5 text-center font-mono text-2xl font-black"
                    />
                    <button
                      type="button"
                      onClick={() => setToolInputVal((v) => String((parseInt(v, 10) || 1) + 1))}
                      className="w-12 h-12 rounded-xl bg-slate-200 font-black flex items-center justify-center cursor-pointer"
                    >
                      <Plus className="w-5 h-5" />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => assistantUpdateSelectedQty(toolInputVal)}
                    className="w-full py-3.5 rounded-xl bg-[#007A33] text-white font-black text-sm cursor-pointer"
                  >
                    Zatwierdź nową ilość
                  </button>
                </div>
              )}

              {assistantToolModal === 'coupon' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-2">
                    {Object.values(COUPONS_DB).map((c) => (
                      <button
                        key={c.code}
                        type="button"
                        onClick={() => setToolInputVal(c.code)}
                        className="px-3 py-1.5 rounded-lg bg-amber-100 text-amber-900 font-mono font-bold text-xs cursor-pointer"
                      >
                        {c.code} ({c.label})
                      </button>
                    ))}
                  </div>
                  <input
                    type="text"
                    value={toolInputVal}
                    onChange={(e) => setToolInputVal(e.target.value)}
                    placeholder="Kod kuponu..."
                    className="w-full border-2 border-slate-300 rounded-xl px-4 py-3 font-mono font-black uppercase text-center"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const c = COUPONS_DB[toolInputVal.trim().toUpperCase()];
                      if (c) {
                        setAppliedCoupon(c);
                        setAssistantToolModal(null);
                        SoundFX.successChord();
                        showToast(`Naliczono rabat ${c.code}`, 'success');
                      } else {
                        SoundFX.errorBeep();
                        showToast('Nieznany kod kuponu', 'error');
                      }
                    }}
                    className="w-full py-3.5 rounded-xl bg-[#007A33] text-white font-black text-sm cursor-pointer"
                  >
                    Zastosuj kupon
                  </button>
                </div>
              )}

              {assistantToolModal === 'clubcard' && (
                <div className="space-y-4">
                  <input
                    type="text"
                    value={toolInputVal}
                    onChange={(e) => setToolInputVal(e.target.value)}
                    placeholder="Numer karty Clubcard..."
                    className="w-full border-2 border-slate-300 rounded-xl px-4 py-3 font-mono font-black text-center"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (toolInputVal.trim()) {
                        setClubcardNumber(toolInputVal.trim());
                        setAssistantToolModal(null);
                        SoundFX.successChord();
                        showToast('Przypisano kartę Clubcard (-5%)', 'success');
                      }
                    }}
                    className="w-full py-3.5 rounded-xl bg-[#007A33] text-white font-black text-sm cursor-pointer"
                  >
                    Przypisz kartę do paragonu
                  </button>
                </div>
              )}

              {assistantToolModal === 'cancel_receipt' && (
                <div className="space-y-4 text-center">
                  <p className="text-sm font-bold text-slate-700">
                    Czy na pewno chcesz anulować cały bieżący paragon na stanowisku {LANE_NUMBER}?
                  </p>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setAssistantToolModal(null)}
                      className="py-3 rounded-xl bg-slate-100 font-black text-xs cursor-pointer"
                    >
                      Wróć
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAssistantToolModal(null);
                        resetCurrentTransaction(true);
                        showToast('Paragon anulowany przez asystenta', 'success');
                      }}
                      className="py-3 rounded-xl bg-[#EE1C2E] text-white font-black text-xs cursor-pointer"
                    >
                      Potwierdź anulowanie
                    </button>
                  </div>
                </div>
              )}

              {assistantToolModal === 'device_status' && (
                <div className="space-y-3 text-xs">
                  {[
                    { name: 'Skaner bioptyczny NCR 7879', status: 'ONLINE • GOTOWY' },
                    {
                      name: 'Waga kontrolna strefy pakowania',
                      status: weightCheckEnabled
                        ? `AKTYWNA • TARA (${scaleTarredOffset})`
                        : 'WYŁĄCZONA PRZEZ ASYSTENTA'
                    },
                    { name: 'Drukarka termiczna paragonów', status: 'ONLINE • PAPIER 92%' },
                    { name: 'Terminal płatniczy Ingenico NFC/PIN', status: 'POŁĄCZONY Z BANKIEM' }
                  ].map((d) => (
                    <div
                      key={d.name}
                      className="flex items-center justify-between bg-slate-50 border border-slate-200 p-3 rounded-xl"
                    >
                      <span className="font-bold text-slate-800">{d.name}</span>
                      <span className="font-mono font-black text-[#007A33]">{d.status}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TOAST POWIADOMIEŃ */}
      <div
        style={{ zIndex: 10000 }}
        className={`fixed top-5 left-1/2 -translate-x-1/2 bg-slate-900 text-white px-5 py-3 rounded-2xl shadow-2xl border border-white/20 font-bold text-xs sm:text-sm flex items-center gap-2.5 transition-all duration-300 pointer-events-none ${
          toast.visible ? 'translate-y-0 opacity-100' : '-translate-y-24 opacity-0'
        }`}
      >
        <Info className={`w-4 h-4 ${toast.type === 'error' ? 'text-rose-400' : 'text-emerald-400'}`} />
        <span>{toast.text}</span>
      </div>

      {/* EKRAN ZAMKNIĘTEJ KASY */}
      {isRegisterClosed && (
        <div
          style={{ zIndex: 9998 }}
          className="fixed inset-0 bg-slate-950/95 backdrop-blur-md flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border-4 border-[#EE1C2E]">
            <div className="bg-[#00539F] text-white px-6 py-4 flex items-center justify-between border-b-4 border-[#EE1C2E]">
              <div className="bg-white rounded-xl px-2.5 py-1">
                <QShopLogo className="h-6 w-auto" color="#0f172a" accentColor="#EE1C2E" showText={true} />
              </div>
              <span className="font-mono font-black text-sm bg-[#003b73] px-3 py-1 rounded-xl">
                {LANE_NUMBER}
              </span>
            </div>

            <div className="p-6 text-center space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-rose-100 text-[#EE1C2E] flex items-center justify-center mx-auto">
                <Lock className="w-8 h-8" />
              </div>
              <div>
                <h2 className="text-2xl font-black text-slate-900">Kasa zamknięta</h2>
                <p className="text-xs text-slate-500 font-semibold mt-1">
                  Stanowisko tymczasowo nieczynne. Zapraszamy do sąsiedniej kasy.
                </p>
              </div>

              <div className="pt-2 border-t border-slate-200">
                <div className="text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2">
                  Otwarcie kasy przez personel (PIN: 1234)
                </div>
                <ScreenPinPad
                  pinValue={closedPinInput}
                  errorText={closedPinError}
                  onDigit={handleClosedRegisterPinDigit}
                  onClear={() => {
                    setClosedPinInput('');
                    setClosedPinError('');
                  }}
                  onSubmit={() => {
                    if (closedPinInput === STAFF_PIN) {
                      SoundFX.successChord();
                      setIsRegisterClosed(false);
                      setClosedPinInput('');
                      setClosedPinError('');
                      showToast('Kasa została ponownie otwarta', 'success');
                    } else {
                      SoundFX.errorBeep();
                      setClosedPinError('Nieprawidłowy kod PIN obsługi!');
                      setClosedPinInput('');
                    }
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}