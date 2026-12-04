import {
  FileSystemItem,
  MissionProgressFlags,
  MissionStep,
  NodeTemplate,
  SceneNode,
  ShortcutGroup,
  TourZone,
} from '../types/godot';

export const INITIAL_MISSION_FLAGS: MissionProgressFlags = {
  selectedPlayer: false,
  pannedOrZoomed: false,
  framedSelection: false,
  usedMoveTool: false,
  enabledGridSnap: false,
  movedNodeWithMoveTool: false,
  usedRotateOrScale: false,
  transformedNode: false,
  changedModulateOrPhysics: false,
  addedNewNode: false,
  openedScriptTab: false,
  editedScriptParam: false,
  ranGame: false,
  collectedCoinInPlay: false,
};

export function createInitialScene(): SceneNode[] {
  return [
    {
      id: 'world',
      name: 'World',
      type: 'Node2D',
      parentId: null,
      position: { x: 0, y: 0 },
      rotation: 0,
      scale: { x: 1, y: 1 },
      visible: true,
      modulate: '#ffffff',
      opacity: 1,
    },
    {
      id: 'player',
      name: 'Player',
      type: 'CharacterBody2D',
      parentId: 'world',
      position: { x: 160, y: 296 },
      rotation: 0,
      scale: { x: 1, y: 1 },
      visible: true,
      modulate: '#478CBF',
      opacity: 1,
      hasScript: true,
      scriptPath: 'res://scripts/player.gd',
      width: 44,
      height: 52,
      speed: 260,
      jumpVelocity: 460,
      gravity: 1100,
      signals: [
        {
          signalName: 'tree_entered',
          targetNode: 'World',
          methodName: '_on_player_ready',
          connected: true,
          descriptionFa: 'هنگام ورود کاراکتر به درخت صحنه اجرا می‌شود.',
        },
        {
          signalName: 'visibility_changed',
          targetNode: 'World',
          methodName: '_on_player_visibility_changed',
          connected: false,
          descriptionFa: 'با مخفی یا نمایان شدن کاراکتر فعال می‌شود.',
        },
      ],
    },
    {
      id: 'player_sprite',
      name: 'Sprite2D',
      type: 'Sprite2D',
      parentId: 'player',
      position: { x: 0, y: 0 },
      rotation: 0,
      scale: { x: 1, y: 1 },
      visible: true,
      modulate: '#ffffff',
      opacity: 1,
    },
    {
      id: 'player_collision',
      name: 'CollisionShape2D',
      type: 'CollisionShape2D',
      parentId: 'player',
      position: { x: 0, y: 0 },
      rotation: 0,
      scale: { x: 1, y: 1 },
      visible: true,
      modulate: '#38bdf8',
      opacity: 1,
      width: 44,
      height: 52,
    },
    {
      id: 'camera',
      name: 'Camera2D',
      type: 'Camera2D',
      parentId: 'world',
      position: { x: 400, y: 225 },
      rotation: 0,
      scale: { x: 1, y: 1 },
      visible: true,
      modulate: '#c084fc',
      opacity: 1,
      width: 800,
      height: 450,
    },
    {
      id: 'ground',
      name: 'Ground',
      type: 'StaticBody2D',
      parentId: 'world',
      position: { x: 400, y: 392 },
      rotation: 0,
      scale: { x: 1, y: 1 },
      visible: true,
      modulate: '#334155',
      opacity: 1,
      width: 720,
      height: 48,
    },
    {
      id: 'platform_1',
      name: 'PlatformLeft',
      type: 'StaticBody2D',
      parentId: 'world',
      position: { x: 320, y: 296 },
      rotation: 0,
      scale: { x: 1, y: 1 },
      visible: true,
      modulate: '#2d4a5e',
      opacity: 1,
      width: 160,
      height: 28,
    },
    {
      id: 'platform_2',
      name: 'PlatformHigh',
      type: 'StaticBody2D',
      parentId: 'world',
      position: { x: 560, y: 216 },
      rotation: 0,
      scale: { x: 1, y: 1 },
      visible: true,
      modulate: '#2d4a5e',
      opacity: 1,
      width: 176,
      height: 28,
    },
    {
      id: 'coin_1',
      name: 'Coin',
      type: 'Area2D',
      parentId: 'world',
      position: { x: 320, y: 248 },
      rotation: 0,
      scale: { x: 1, y: 1 },
      visible: true,
      modulate: '#FBBF24',
      opacity: 1,
      width: 28,
      height: 28,
      coinValue: 10,
      signals: [
        {
          signalName: 'body_entered(body: Node2D)',
          targetNode: 'World',
          methodName: '_on_coin_body_entered',
          connected: true,
          descriptionFa: 'وقتی کاراکتر به سکه برخورد کند، امتیاز اضافه می‌شود.',
        },
        {
          signalName: 'body_exited(body: Node2D)',
          targetNode: 'World',
          methodName: '_on_coin_body_exited',
          connected: false,
          descriptionFa: 'هنگام خروج کاراکتر از محدوده Area2D اجرا می‌شود.',
        },
      ],
    },
    {
      id: 'coin_2',
      name: 'BonusCoin',
      type: 'Area2D',
      parentId: 'world',
      position: { x: 560, y: 168 },
      rotation: 0,
      scale: { x: 1, y: 1 },
      visible: true,
      modulate: '#FBBF24',
      opacity: 1,
      width: 28,
      height: 28,
      coinValue: 25,
      signals: [
        {
          signalName: 'body_entered(body: Node2D)',
          targetNode: 'World',
          methodName: '_on_bonus_coin_entered',
          connected: true,
          descriptionFa: 'با لمس سکه طلایی، ۲۵ امتیاز در Output ثبت می‌شود.',
        },
      ],
    },
    {
      id: 'welcome_label',
      name: 'TitleLabel',
      type: 'Label',
      parentId: 'world',
      position: { x: 400, y: 76 },
      rotation: 0,
      scale: { x: 1, y: 1 },
      visible: true,
      modulate: '#E2E8F0',
      opacity: 1,
      text: 'GODOT 2D STAGE',
    },
    {
      id: 'lamp_light',
      name: 'PointLight2D',
      type: 'PointLight2D',
      parentId: 'world',
      position: { x: 560, y: 152 },
      rotation: 0,
      scale: { x: 1, y: 1 },
      visible: true,
      modulate: '#60A5FA',
      opacity: 0.75,
      lightRadius: 110,
      lightEnergy: 1.0,
    },
  ];
}

export const FILESYSTEM_TREE: FileSystemItem[] = [
  {
    id: 'fs_root',
    name: 'res://',
    path: 'res://',
    kind: 'folder',
    descriptionFa: 'پوشه ریشه پروژه در گودو که تمام صحنه‌ها، کدها و دارایی‌ها داخل آن هستند.',
    children: [
      {
        id: 'fs_scenes',
        name: 'scenes',
        path: 'res://scenes',
        kind: 'folder',
        descriptionFa: 'محل نگهداری فایل‌های صحنه (.tscn) برای مراحل و کاراکترها.',
        children: [
          {
            id: 'fs_main_tscn',
            name: 'main.tscn',
            path: 'res://scenes/main.tscn',
            kind: 'scene',
            descriptionFa: 'صحنه اصلی بازی ۲ بعدی که هم‌اکنون در Viewport باز است.',
          },
        ],
      },
      {
        id: 'fs_scripts',
        name: 'scripts',
        path: 'res://scripts',
        kind: 'folder',
        descriptionFa: 'پوشه کدهای منطق بازی به زبان GDScript (.gd).',
        children: [
          {
            id: 'fs_player_gd',
            name: 'player.gd',
            path: 'res://scripts/player.gd',
            kind: 'script',
            descriptionFa: 'اسکریپت کنترل حرکت، پرش و گرانش نود Player. برای مشاهده کلیک کنید.',
          },
        ],
      },
      {
        id: 'fs_assets',
        name: 'assets',
        path: 'res://assets',
        kind: 'folder',
        descriptionFa: 'تصاویر اسپرایت، کاشی‌ها و منابع بصری بازی.',
        children: [
          {
            id: 'fs_robot_png',
            name: 'godot_bot.svg',
            path: 'res://assets/godot_bot.svg',
            kind: 'asset',
            descriptionFa: 'تصویر برداری کاراکتر ربات گودو متصل به Sprite2D.',
          },
          {
            id: 'fs_coin_png',
            name: 'gold_coin.svg',
            path: 'res://assets/gold_coin.svg',
            kind: 'asset',
            descriptionFa: 'آیکون سکه امتیازدهی برای نودهای Area2D.',
          },
          {
            id: 'fs_tile_png',
            name: 'platform_block.svg',
            path: 'res://assets/platform_block.svg',
            kind: 'asset',
            descriptionFa: 'بافت سکوی سنگی برای نودهای StaticBody2D.',
          },
        ],
      },
    ],
  },
];

export const NODE_TEMPLATES: NodeTemplate[] = [
  {
    type: 'StaticBody2D',
    category: 'Physics (فیزیک ثابت)',
    defaultName: 'Platform',
    color: '#60A5FA',
    descriptionFa: 'جسم فیزیکی ثابت برای ساخت زمین، دیوارها و سکوهایی که حرکت نمی‌کنند.',
    defaults: {
      width: 144,
      height: 28,
      modulate: '#2d4a5e',
    },
  },
  {
    type: 'Area2D',
    category: 'Detection (تشخیص برخورد)',
    defaultName: 'Coin',
    color: '#FBBF24',
    descriptionFa: 'محدوده تشخیص ورود/خروج اشیاء؛ عالی برای سکه، تله، دروازه پایان یا کلید.',
    defaults: {
      width: 28,
      height: 28,
      modulate: '#FBBF24',
      coinValue: 15,
      signals: [
        {
          signalName: 'body_entered(body: Node2D)',
          targetNode: 'World',
          methodName: '_on_coin_body_entered',
          connected: true,
          descriptionFa: 'هنگام برخورد بازیکن با این نود اجرا می‌شود.',
        },
      ],
    },
  },
  {
    type: 'Sprite2D',
    category: 'Visuals (تصویر ۲ بعدی)',
    defaultName: 'CrateSprite',
    color: '#38BDF8',
    descriptionFa: 'نمایش یک تصویر یا بافت ۲ بعدی در صحنه بدون برخورد فیزیکی.',
    defaults: {
      width: 40,
      height: 40,
      modulate: '#38BDF8',
    },
  },
  {
    type: 'Label',
    category: 'UI (رابط کاربری)',
    defaultName: 'HintLabel',
    color: '#34D399',
    descriptionFa: 'نمایش متن روی صفحه مانند عنوان مرحله، راهنما یا امتیاز.',
    defaults: {
      text: 'NEW LEVEL',
      modulate: '#F8FAFC',
    },
  },
  {
    type: 'PointLight2D',
    category: 'Lighting (نورپردازی)',
    defaultName: 'GlowLight',
    color: '#FDE047',
    descriptionFa: 'منبع نور نقطه‌ای ۲ بعدی برای ایجاد اتمسفر و درخشش روی صحنه.',
    defaults: {
      lightRadius: 100,
      lightEnergy: 1.0,
      modulate: '#FDE047',
      opacity: 0.75,
    },
  },
  {
    type: 'Node2D',
    category: 'Base (پایه)',
    defaultName: 'GroupNode',
    color: '#93C5FD',
    descriptionFa: 'نود پایه ۲ بعدی برای گروه‌بندی و سازمان‌دهی نودهای فرزند.',
    defaults: {
      modulate: '#93C5FD',
    },
  },
];

export const MISSIONS: MissionStep[] = [
  {
    id: 'm1_select',
    number: 1,
    titleFa: 'انتخاب کاراکتر در درخت صحنه',
    subtitleEn: 'Scene Tree & Selection',
    instructionFa:
      'در پنل سمت چپ (Scene) روی نود Player کلیک کنید تا انتخاب شود و ویژگی‌های آن در Inspector نمایش داده شود.',
    hintFa: 'می‌توانید مستقیماً روی ربات آبی در وسط صفحه یا نام Player در لیست سمت چپ کلیک کنید.',
    shortcuts: ['Click', 'Q'],
    spotlightZone: 'scene',
    checkCompleted: (f) => f.selectedPlayer,
  },
  {
    id: 'm2_camera',
    number: 2,
    titleFa: 'تسلط بر حرکت دوربین صحنه (Pan & Zoom)',
    subtitleEn: '2D Viewport Navigation',
    instructionFa:
      'صحنه را با اسکرول ماوس زوم کنید یا با نگه‌داشتن Space و کشیدن ماوس جابه‌جا شوید؛ سپس کلید F را بزنید تا روی نود انتخابی فوکوس شود.',
    hintFa: 'کلید F (یا دکمه Focus در نوار ابزار بالای Viewport) دوربین را سریعاً روی نود انتخابی تنظیم می‌کند.',
    shortcuts: ['Space + Drag', 'Scroll', 'F'],
    spotlightZone: 'viewport',
    checkCompleted: (f) => f.pannedOrZoomed && f.framedSelection,
  },
  {
    id: 'm3_move_snap',
    number: 3,
    titleFa: 'جابجایی دقیق با ابزار Move و Grid Snap',
    subtitleEn: 'Move Tool (W) & Grid Snap (G)',
    instructionFa:
      'ابزار جابجایی (کلید W) و قفل شبکه (کلید G) را فعال کنید، سپس یکی از سکوها یا کاراکتر را در Viewport جابه‌جا کنید.',
    hintFa: 'وقتی ابزار W فعال است، فلش قرمز برای محور X و فلش سبز برای محور Y ظاهر می‌شود.',
    shortcuts: ['W', 'G'],
    spotlightZone: 'viewport',
    checkCompleted: (f) => f.usedMoveTool && f.enabledGridSnap && f.movedNodeWithMoveTool,
  },
  {
    id: 'm4_transform',
    number: 4,
    titleFa: 'چرخش و تغییر اندازه نودها',
    subtitleEn: 'Rotate (E) & Scale (S)',
    instructionFa:
      'کلید E (چرخش) یا S (مقیاس) را بزنید و با کشیدن دستگیره‌های گیزمو در صحنه، اندازه یا زاویه یک نود را تغییر دهید.',
    hintFa: 'دستگیره دایره‌ای برای چرخش (E) و مربع‌های قرمز و سبز برای بزرگ/کوچک کردن (S) هستند.',
    shortcuts: ['E', 'S'],
    spotlightZone: 'viewport',
    checkCompleted: (f) => f.usedRotateOrScale && f.transformedNode,
  },
  {
    id: 'm5_inspector',
    number: 5,
    titleFa: 'شخصی‌سازی در پنل Inspector',
    subtitleEn: 'Inspector Properties',
    instructionFa:
      'نود Player را انتخاب کنید و در پنل سمت راست (Inspector)، رنگ Modulate یا قدرت پرش (Jump Velocity) آن را تغییر دهید.',
    hintFa: 'هر تغییری که در Inspector می‌دهید، بلافاصله در ظاهر صحنه و اجرای بازی اعمال می‌شود.',
    shortcuts: ['Inspector'],
    spotlightZone: 'inspector',
    checkCompleted: (f) => f.changedModulateOrPhysics,
  },
  {
    id: 'm6_add_node',
    number: 6,
    titleFa: 'ساخت یک نود جدید در بازی',
    subtitleEn: 'Create New Node (Ctrl+A)',
    instructionFa:
      'دکمه + در بالای پنل Scene را بزنید (یا Ctrl+A بگیرید) و یک نود جدید مثل Coin (Area2D) یا Platform (StaticBody2D) به صحنه اضافه کنید.',
    hintFa: 'در گودو همه‌چیز از نودها ساخته می‌شود؛ از سکو و کاراکتر گرفته تا صدا و نور!',
    shortcuts: ['Ctrl + A', '+'],
    spotlightZone: 'scene',
    checkCompleted: (f) => f.addedNewNode,
  },
  {
    id: 'm7_script',
    number: 7,
    titleFa: 'آشنایی با اسکریپت GDScript',
    subtitleEn: 'Script Workspace',
    instructionFa:
      'وارد تب Script در بالای صفحه شوید (یا روی آیکون اسکریپت کنار Player کلیک کنید) و یکی از پارامترهای SPEED یا JUMP_VELOCITY را تغییر دهید.',
    hintFa: 'GDScript زبان اختصاصی و ساده گودو است که شباهت زیادی به Python دارد.',
    shortcuts: ['Script Tab'],
    spotlightZone: 'playbar',
    checkCompleted: (f) => f.openedScriptTab && f.editedScriptParam,
  },
  {
    id: 'm8_play',
    number: 8,
    titleFa: 'اجرای زنده بازی و گرفتن سکه!',
    subtitleEn: 'Run Current Scene (F6)',
    instructionFa:
      'دکمه اجرای صحنه (آیکون فیلم/پلی در بالا سمت راست یا کلید F6) را بزنید، با WASD و Space بازی کنید و حداقل یک سکه جمع کنید.',
    hintFa: 'کلید F5 کل پروژه و کلید F6 صحنه فعلی را اجرا می‌کند. با کلید F8 یا Esc از حالت اجرا خارج شوید.',
    shortcuts: ['F6', 'WASD', 'Space'],
    spotlightZone: 'playbar',
    checkCompleted: (f) => f.ranGame && f.collectedCoinInPlay,
  },
];

export const TOUR_ZONES: TourZone[] = [
  {
    id: 'playbar',
    titleEn: 'Top Bar, Workspaces & Play Controls',
    titleFa: 'نوار منو، فضای کاری و دکمه‌های اجرا',
    summaryFa:
      'مرکز فرماندهی ادیتور برای جابه‌جایی میان فضای ۲ بعدی (2D)، کدنویسی (Script) و اجرای مستقیم بازی.',
    detailsFa:
      'در سمت چپ منوهای اصلی (Scene، Project، Editor)، در وسط انتخابگر فضای کاری (2D / Script / AssetLib) و در سمت راست دکمه‌های اجرای پروژه (F5)، اجرای صحنه جاری (F6) و توقف (F8) قرار دارند.',
    workflowTipFa:
      'برای تست سریع مرحله‌ای که همین الان رویش کار می‌کنید، به‌جای کل پروژه از دکمه Run Current Scene (F6) استفاده کنید.',
    shortcuts: [
      { keys: 'F5', labelFa: 'اجرای کل پروژه' },
      { keys: 'F6', labelFa: 'اجرای صحنه فعلی' },
      { keys: 'F8', labelFa: 'توقف بازی' },
      { keys: 'Ctrl + S', labelFa: 'ذخیره صحنه' },
    ],
  },
  {
    id: 'scene',
    titleEn: 'Scene Dock (Node Tree)',
    titleFa: 'درخت صحنه و نودها (Scene)',
    summaryFa:
      'قلب معماری Godot! هر بازی در گودو از درختی از نودهای کوچک و تخصصی تشکیل می‌شود.',
    detailsFa:
      'نود ریشه (اینجا World) والد سایر نودهاست. وقتی نود Player جابه‌جا می‌شود، فرزندانش (Sprite2D و CollisionShape2D) هم همراهش حرکت می‌کنند. آیکون چشم برای مخفی کردن، و آیکون طومار برای باز کردن کد متصل به نود است.',
    workflowTipFa:
      'برای ساخت نود فرزند جدید، ابتدا نود والد را انتخاب کنید و سپس کلید Ctrl+A را بزنید.',
    shortcuts: [
      { keys: 'Ctrl + A', labelFa: 'افزودن نود جدید' },
      { keys: 'Delete', labelFa: 'حذف نود انتخابی' },
      { keys: 'Ctrl + D', labelFa: 'تکثیر نود انتخابی' },
    ],
  },
  {
    id: 'filesystem',
    titleEn: 'FileSystem Dock (res://)',
    titleFa: 'مدیریت فایل‌های پروژه (FileSystem)',
    summaryFa:
      'نمایشگر تمام فایل‌ها، صحنه‌ها (.tscn)، اسکریپت‌ها (.gd) و تصاویر موجود در پوشه پروژه.',
    detailsFa:
      'در گودو مسیر تمام فایل‌های پروژه با پیشوند res:// شروع می‌شود. از این پنل می‌توانید فایل‌های کد را برای ویرایش باز کنید یا تصاویر و صحنه‌های آماده را درون Viewport بکشید.',
    workflowTipFa:
      'سازمان‌دهی پروژه به پوشه‌های scenes، scripts و assets از همان ابتدا، مدیریت بازی‌های بزرگ را بسیار آسان می‌کند.',
    shortcuts: [
      { keys: 'Double Click', labelFa: 'باز کردن صحنه یا اسکریپت' },
    ],
  },
  {
    id: 'viewport',
    titleEn: '2D Viewport & Transform Toolbar',
    titleFa: 'بوم ۲ بعدی و نوار ابزار ویرایش (Viewport)',
    summaryFa:
      'محل چیدمان بصری مرحله، تنظیم موقعیت کاراکترها، سکوها، دوربین و تست فاصله‌ها.',
    detailsFa:
      'کادر آبی‌رنگ، محدوده دید دوربین بازی را نشان می‌دهد. خط قرمز محور X (افقی) و خط سبز محور Y (عمودی به سمت پایین در گودو ۲ بعدی) است. نوار ابزار بالای بوم کلیدهای Q/W/E/S و Grid Snap را کنترل می‌کند.',
    workflowTipFa:
      'در فضای ۲ بعدی گودو، مقدار مثبت Y به سمت پایین است! برای همین سرعت پرش بازیکن عدد منفی در کد دارد.',
    shortcuts: [
      { keys: 'Q / W / E / S', labelFa: 'انتخاب / جابجایی / چرخش / مقیاس' },
      { keys: 'Space + Drag', labelFa: 'حرکت دادن دوربین بوم (Pan)' },
      { keys: 'Scroll', labelFa: 'بزرگ‌نمایی و کوچک‌نمایی (Zoom)' },
      { keys: 'G / F', labelFa: 'قفل شبکه / فوکوس روی نود' },
    ],
  },
  {
    id: 'inspector',
    titleEn: 'Inspector & Node (Signals) Dock',
    titleFa: 'پنجره ویژگی‌ها (Inspector) و سیگنال‌ها (Node)',
    summaryFa:
      'هر نودی را که انتخاب کنید، تمام تنظیمات عددی، ظاهری و فیزیکی آن اینجا ظاهر می‌شود.',
    detailsFa:
      'در تب Inspector می‌توانید مکان (Position)، زاویه (Rotation)، مقیاس (Scale)، رنگ (Modulate) و متغیرهای @export اسکریپت را تنظیم کنید. در تب Node کنار آن، سیگنال‌ها (رویدادهایی مثل برخورد با سکه) به کد متصل می‌شوند.',
    workflowTipFa:
      'با استفاده از کلمه کلیدی @export در کد GDScript، متغیرهای شما مستقیم داخل Inspector نمایش داده می‌شوند تا بدون دست زدن به کد، حس بازی را تنظیم کنید.',
    shortcuts: [
      { keys: 'Drag / Type', labelFa: 'تغییر زنده مقادیر Transform' },
    ],
  },
  {
    id: 'output',
    titleEn: 'Bottom Panel (Output & Debugger)',
    titleFa: 'پنل پایین (Output و عیب‌یاب)',
    summaryFa:
      'محل نمایش پیام‌های دستور print()، خطاها، وضعیت ذخیره صحنه و رویدادهای زنده هنگام اجرای بازی.',
    detailsFa:
      'هر زمان در بازی اتفاقی بیفتد (مثلاً سیگنال جمع‌کردن سکه اجرا شود یا اسکریپت پیامی چاپ کند)، گزارش دقیق آن با زمان ثبت در بخش Output نمایش داده می‌شود.',
    workflowTipFa:
      'برای عیب‌یابی سریع کدها، استفاده از دستور print() و بررسی پنل Output بهترین دوست برنامه‌نویسان گودو است.',
    shortcuts: [
      { keys: 'Clear', labelFa: 'پاک‌سازی گزارش‌های قبلی' },
    ],
  },
];

export const SHORTCUT_GROUPS: ShortcutGroup[] = [
  {
    groupFa: 'ابزارهای محیط ۲ بعدی (2D Viewport)',
    items: [
      { keys: 'Q', actionEn: 'Select Mode', actionFa: 'حالت انتخاب عادی' },
      { keys: 'W', actionEn: 'Move Mode', actionFa: 'ابزار جابجایی با محورهای X/Y' },
      { keys: 'E', actionEn: 'Rotate Mode', actionFa: 'ابزار چرخش نود' },
      { keys: 'S', actionEn: 'Scale Mode', actionFa: 'ابزار تغییر اندازه (مقیاس)' },
      { keys: 'G', actionEn: 'Toggle Grid Snap', actionFa: 'فعال/غیرفعال کردن قفل روی شبکه' },
      { keys: 'F', actionEn: 'Focus Selection', actionFa: 'تنظیم دوربین روی نود انتخابی' },
      { keys: 'Space + Drag', actionEn: 'Pan Viewport', actionFa: 'حرکت دادن صفحه بوم' },
      { keys: 'Mouse Wheel', actionEn: 'Zoom In / Out', actionFa: 'بزرگ‌نمایی و کوچک‌نمایی' },
    ],
  },
  {
    groupFa: 'مدیریت صحنه و نودها (Scene Tree)',
    items: [
      { keys: 'Ctrl + A', actionEn: 'Add Child Node', actionFa: 'افزودن نود فرزند جدید' },
      { keys: 'Ctrl + D', actionEn: 'Duplicate Node', actionFa: 'ساخت کپی از نود انتخابی' },
      { keys: 'Delete', actionEn: 'Delete Node', actionFa: 'حذف نود انتخابی' },
      { keys: 'Ctrl + S', actionEn: 'Save Scene', actionFa: 'ذخیره تغییرات صحنه' },
    ],
  },
  {
    groupFa: 'اجرا و تست بازی (Play & Debug)',
    items: [
      { keys: 'F5', actionEn: 'Run Project', actionFa: 'اجرای کامل پروژه بازی' },
      { keys: 'F6', actionEn: 'Run Current Scene', actionFa: 'اجرای سریع صحنه فعلی' },
      { keys: 'F8 / Esc', actionEn: 'Stop Running Game', actionFa: 'بستن پنجره بازی و بازگشت به ادیتور' },
      { keys: 'WASD / Arrows + Space', actionEn: 'Playtest Controls', actionFa: 'حرکت و پرش کاراکتر هنگام تست' },
    ],
  },
];

export const GODOT_MODULATE_SWATCHES = [
  '#478CBF',
  '#38BDF8',
  '#34D399',
  '#FBBF24',
  '#F87171',
  '#C084FC',
  '#F472B6',
  '#E2E8F0',
  '#334155',
];
