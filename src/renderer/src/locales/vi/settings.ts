// Vietnamese strings for the settings area (keyed by the English text).
const vi: Record<string, string> = {
  // Settings page
  'Settings saved': 'Đã lưu cài đặt',
  'Updates are checked only in the installed app.': 'Chỉ kiểm tra cập nhật trong bản app đã cài đặt.',
  'Checks GitHub for a new version at startup and every 6 hours.': 'Kiểm tra phiên bản mới trên GitHub khi khởi động và mỗi 6 giờ.',
  'Checking for updates...': 'Đang kiểm tra cập nhật...',
  'You have the latest version.': 'Bạn đang dùng phiên bản mới nhất.',
  'Version {v} is available.': 'Đã có phiên bản {v}.',
  'Downloading version {v} ({p}%)...': 'Đang tải phiên bản {v} ({p}%)...',
  'Version {v} is ready: restart to install it.': 'Phiên bản {v} đã sẵn sàng: khởi động lại để cài đặt.',
  'Update check failed: {message}': 'Kiểm tra cập nhật thất bại: {message}',
  'unknown error': 'lỗi không xác định',
  'The Save button applies to Browser, Ahrefs and Link monitor. AI writing has its own Save and test.':
    'Nút Lưu áp dụng cho Trình duyệt, Ahrefs và Theo dõi link. Viết bài bằng AI có nút Lưu và kiểm tra riêng.',
  Save: 'Lưu',
  'AI writing': 'Viết bài bằng AI',
  'OpenAI-compatible': 'Tương thích OpenAI',
  Browser: 'Trình duyệt',
  'Browser path': 'Đường dẫn trình duyệt',
  'Leave empty to auto-detect (Brave first, then Chrome, then Edge).': 'Để trống để tự nhận diện (ưu tiên Brave, rồi Chrome, rồi Edge).',
  'Dedicated profile folder': 'Thư mục hồ sơ riêng',
  'Separate from your main browser profile, one folder per browser (now: {browser}).':
    'Tách biệt với hồ sơ trình duyệt chính của bạn, mỗi trình duyệt một thư mục (hiện tại: {browser}).',
  'Separate from your main browser profile, one folder per browser.': 'Tách biệt với hồ sơ trình duyệt chính của bạn, mỗi trình duyệt một thư mục.',
  'Sign in to each site once here; sessions persist. Switching browser means signing in again.':
    'Đăng nhập từng trang một lần tại đây; phiên đăng nhập được giữ lại. Đổi trình duyệt thì phải đăng nhập lại.',
  App: 'Ứng dụng',
  'Restart to update': 'Khởi động lại để cập nhật',
  'Download update': 'Tải bản cập nhật',
  'Check for updates': 'Kiểm tra cập nhật',
  'Keep running in the tray when the window is closed': 'Vẫn chạy dưới khay hệ thống khi đóng cửa sổ',
  'The link monitor keeps checking in the background. Use Quit in the tray icon menu to exit.':
    'Theo dõi link vẫn tiếp tục kiểm tra ngầm. Chọn Quit trong menu biểu tượng ở khay để thoát hẳn.',
  'key configured': 'đã có key',
  'no key': 'chưa có key',
  'Used by Launch sites, Fetch DR (free DR endpoint, 0 API units). Defaults to AHREFS_API_KEY in .env.':
    'Dùng cho Trang launch, Lấy DR (endpoint DR miễn phí, 0 đơn vị API). Mặc định lấy AHREFS_API_KEY trong .env.',
  'API key override': 'Ghi đè API key',
  'Leave empty to keep the current key. Stored locally in the app database.': 'Để trống để giữ key hiện tại. Được lưu cục bộ trong cơ sở dữ liệu của app.',
  'Link monitor': 'Theo dõi link',
  'Re-check every (hours)': 'Chu kỳ kiểm tra (giờ)',

  // Browser extension card
  'Browser extension': 'Extension trình duyệt',
  connected: 'đã kết nối',
  'not seen yet': 'chưa thấy',
  Refresh: 'Làm mới',
  'Open now on the Launch page opens the submit page in a normal browser window, so bot checks such as Cloudflare pass. The Backlink Launchpad panel on the page fills the form, remembers what you type for the next sites, and saves the live post URL. You still review and submit yourself.':
    'Nút Mở ngay ở trang Launch mở trang gửi bài trong cửa sổ trình duyệt bình thường, nên vượt qua được các bước kiểm tra bot như Cloudflare. Bảng Backlink Launchpad trên trang sẽ điền form, ghi nhớ những gì bạn nhập cho các trang sau và lưu URL bài đã đăng. Bạn vẫn tự xem lại và tự gửi.',
  'Last seen {time}.': 'Lần cuối thấy: {time}.',
  'Form recipes': 'Mẫu điền form',
  'Which field means what on each site, learned as you fill forms:': 'Ô nào có ý nghĩa gì trên từng trang, học được khi bạn điền form:',
  '{fields} fields on {sites} site(s)': '{fields} ô trên {sites} trang',
  ', plus {n} shared site(s) built in': ', cùng {n} trang dùng chung có sẵn',
  'No personal values: safe to share with your team, or to add to catalog/forms.json on GitHub so everyone gets them.':
    'Không chứa dữ liệu cá nhân: có thể chia sẻ an toàn với team, hoặc thêm vào catalog/forms.json trên GitHub để mọi người cùng dùng.',
  'Saved to {path}': 'Đã lưu vào {path}',
  Export: 'Xuất',
  'Imported {fields} field(s) for {sites} site(s)': 'Đã nhập {fields} ô cho {sites} trang',
  Import: 'Nhập',
  'Chrome needs the extension added once': 'Chrome cần thêm extension một lần',
  "Click Login window on the Launch page to open the app's Chrome window.": 'Bấm Cửa sổ đăng nhập ở trang Launch để mở cửa sổ Chrome của app.',
  'Type in': 'Gõ',
  'in the address bar and turn on Developer mode (top right).': 'vào thanh địa chỉ và bật Developer mode (góc trên bên phải).',
  'Click Load unpacked and choose this folder (Copy path, then paste it in the folder box):':
    'Bấm Load unpacked và chọn thư mục này (Sao chép đường dẫn, rồi dán vào ô thư mục):',
  Copied: 'Đã sao chép',
  'Copy path': 'Sao chép đường dẫn',
  "It stays in the app's profile. Brave and Microsoft Edge load it by themselves.": 'Extension sẽ nằm trong hồ sơ của app. Brave và Microsoft Edge tự tải extension.',
  'Install a browser first.': 'Hãy cài một trình duyệt trước.',
  '{browser} loads the extension by itself when the app opens it.': '{browser} tự tải extension khi app mở trình duyệt.',

  // Sign-up profile
  'Sign-up profile saved': 'Đã lưu hồ sơ đăng ký',
  'Sign-up profile': 'Hồ sơ đăng ký',
  'Save profile': 'Lưu hồ sơ',
  'The browser extension fills these into sign-up and sign-in forms on catalog sites, with your password below or, if it is empty, a strong one made for each site. Only what you enter here is used. It never ticks terms boxes and never clicks the sign-up button.':
    'Extension sẽ điền các thông tin này vào form đăng ký và đăng nhập trên các trang trong danh mục, kèm mật khẩu bên dưới, hoặc nếu để trống thì tạo mật khẩu mạnh riêng cho từng trang. Chỉ dùng những gì bạn nhập ở đây. Extension không bao giờ tự tích ô điều khoản và không bao giờ bấm nút đăng ký.',
  'First name (Tên)': 'Tên',
  'Last name (Họ và chữ đệm)': 'Họ và chữ đệm',
  Username: 'Tên đăng nhập',
  Email: 'Email',
  'Phone (optional)': 'Số điện thoại (tùy chọn)',
  'Password (optional)': 'Mật khẩu (tùy chọn)',
  'Filled into sign-up and sign-in forms on every site. Leave empty to get a strong, different password for each site (safer, see Saved accounts).':
    'Được điền vào form đăng ký và đăng nhập trên mọi trang. Để trống để mỗi trang có một mật khẩu mạnh riêng (an toàn hơn, xem Tài khoản đã lưu).',
  'Fill sign-up and sign-in forms as soon as the page opens': 'Điền form đăng ký và đăng nhập ngay khi trang mở',
  'Off: the panel on the page shows a Fill button instead. Full names are written family name first on Vietnamese pages.':
    'Tắt: bảng trên trang sẽ hiện nút Điền thay vào đó. Trên trang tiếng Việt, họ tên được viết họ trước.',
  'This computer has no keychain, so passwords are generated but not saved. Copy each one when it is filled.':
    'Máy này không có keychain nên mật khẩu được tạo nhưng không được lưu. Hãy sao chép từng mật khẩu khi được điền.',

  // Saved accounts
  'Saved accounts': 'Tài khoản đã lưu',
  "None yet. When the extension fills a sign-up form, the site's password is kept here, encrypted with your computer's keychain.":
    'Chưa có. Khi extension điền form đăng ký, mật khẩu của trang sẽ được lưu tại đây, mã hóa bằng keychain của máy bạn.',
  'no username': 'không có tên người dùng',
  'cannot be read on this computer': 'không đọc được trên máy này',
  Copy: 'Sao chép',
  'Forget this account': 'Quên tài khoản này',
  'Forget the saved password for {site}? The account on the site is not affected.': 'Quên mật khẩu đã lưu cho {site}? Tài khoản trên trang đó không bị ảnh hưởng.',

  // AI setup
  Recommended: 'Khuyên dùng',
  'No setup: paste the API key from your Wriai account. Generation is billed in Wriai credits by the number of characters written.':
    'Không cần cài đặt: dán API key từ tài khoản Wriai của bạn. Chi phí tính bằng credit Wriai theo số ký tự được viết.',
  'Bring your own endpoint and key (OpenAI, OpenRouter, a gateway, a local model). Billed by that provider.':
    'Dùng endpoint và key của riêng bạn (OpenAI, OpenRouter, gateway, model chạy local). Nhà cung cấp đó tự tính phí.',
  'Wriai API key': 'Wriai API key',
  'Wriai API key (saved, leave empty to keep it)': 'Wriai API key (đã lưu, để trống để giữ nguyên)',
  'Get your API key': 'Lấy API key',
  'No account yet?': 'Chưa có tài khoản?',
  'Create one on wriai.com': 'Tạo tài khoản trên wriai.com',
  '(API access needs an active Wriai plan)': '(cần gói Wriai đang hoạt động để dùng API)',
  Endpoint: 'Endpoint',
  Models: 'Model',
  'Separated by | (first is primary)': 'Phân cách bằng | (model đầu tiên là chính)',
  'API key': 'API key',
  'API key (configured, leave empty to keep it)': 'API key (đã cấu hình, để trống để giữ nguyên)',
  'Save and test': 'Lưu và kiểm tra',
  'Failed: ': 'Thất bại: ',
  'A key is saved for this provider.': 'Đã lưu key cho nhà cung cấp này.',
  'No key saved for this provider yet.': 'Chưa lưu key cho nhà cung cấp này.',

  // Setup guide
  'Choose your language': 'Chọn ngôn ngữ',
  'You can change it later in Settings.': 'Bạn có thể đổi lại sau trong Cài đặt.',
  Welcome: 'Chào mừng',
  Start: 'Bắt đầu',
  'Welcome to {app}': 'Chào mừng đến với {app}',
  'plan, write and track your launch posts and backlinks': 'lên kế hoạch, viết và theo dõi bài launch và backlink của bạn',
  'A catalog of 500+ directories, launch sites, blogs and communities, scored by priority and Ahrefs DR.':
    'Danh mục hơn 500 thư mục, trang launch, blog và cộng đồng, chấm điểm theo độ ưu tiên và Ahrefs DR.',
  'AI writes a unique, value-first post for each site, in its language and format.':
    'AI viết một bài riêng, đặt giá trị lên trước, cho từng trang, đúng ngôn ngữ và định dạng của trang đó.',
  'A posting session opens each submit page pre-filled and saves the live URL when you publish.':
    'Phiên đăng bài mở từng trang gửi bài đã điền sẵn và lưu URL bài khi bạn đăng.',
  'The link monitor checks that your links stay live, and whether they are dofollow.':
    'Theo dõi link kiểm tra link của bạn còn sống không và có phải dofollow không.',
  'You stay in control.': 'Bạn luôn nắm quyền kiểm soát.',
  "The app never submits forms, never solves CAPTCHAs and never creates accounts. You review every post and click submit yourself, and follow each community's rules.":
    'App không bao giờ tự gửi form, không giải CAPTCHA và không tạo tài khoản. Bạn tự xem lại từng bài, tự bấm gửi và tuân thủ quy định của từng cộng đồng.',
  'The app drives a separate browser profile to open submit pages. Brave, Chrome or Microsoft Edge all work; the first one found is used.':
    'App điều khiển một hồ sơ trình duyệt riêng để mở các trang gửi bài. Brave, Chrome hay Microsoft Edge đều được; app dùng trình duyệt tìm thấy đầu tiên.',
  '{browser} found.': 'Đã tìm thấy {browser}.',
  'No browser found.': 'Không tìm thấy trình duyệt.',
  'Install Brave, Chrome or Microsoft Edge, then click Check again, or enter the path of an installed Chromium browser.':
    'Hãy cài Brave, Chrome hoặc Microsoft Edge rồi bấm Kiểm tra lại, hoặc nhập đường dẫn của một trình duyệt Chromium đã cài.',
  'Download Brave': 'Tải Brave',
  'Browser path (optional)': 'Đường dẫn trình duyệt (tùy chọn)',
  'Leave empty to auto-detect.': 'Để trống để tự nhận diện.',
  'Check again': 'Kiểm tra lại',
  'Pick how posts are written. You can change this later in Settings, or skip it and write posts yourself.':
    'Chọn cách viết bài. Bạn có thể đổi sau trong Cài đặt, hoặc bỏ qua và tự viết bài.',
  'You are ready': 'Bạn đã sẵn sàng',
  'Next: create a project for the site you want to promote.': 'Tiếp theo: tạo dự án cho trang bạn muốn quảng bá.',
  '1. Projects:': '1. Dự án:',
  'name, description, target URLs and anchors, logo and screenshots.': 'tên, mô tả, URL đích và anchor, logo và ảnh chụp màn hình.',
  '2. Launch sites:': '2. Trang launch:',
  'filter by priority or DR, Fetch DR if you have an Ahrefs key.': 'lọc theo độ ưu tiên hoặc DR, Lấy DR nếu bạn có key Ahrefs.',
  '3. Launch:': '3. Launch:',
  'tick 10 to 30 high-priority launch sites and press Start: each site opens in turn and the extension fills it.':
    'chọn 10 đến 30 trang launch ưu tiên cao và bấm Bắt đầu: từng trang lần lượt mở ra và extension sẽ điền sẵn.',
  '4. Link monitor:': '4. Theo dõi link:',
  'check which links are live and dofollow.': 'kiểm tra link nào còn sống và là dofollow.',
  'Browser:': 'Trình duyệt:',
  'not set': 'chưa thiết lập',
  'AI writing:': 'Viết bài bằng AI:',
  ready: 'sẵn sàng',
  'not set (posts can still be written by hand)': 'chưa thiết lập (vẫn có thể tự viết bài)',
  'Skip setup': 'Bỏ qua thiết lập',
  Back: 'Quay lại',
  'Get started': 'Bắt đầu',
  Next: 'Tiếp',
  'Create my first project': 'Tạo dự án đầu tiên',

  // Update notice
  'Downloading version {v}': 'Đang tải phiên bản {v}',
  'Version {v} is ready': 'Phiên bản {v} đã sẵn sàng',
  'It also installs automatically the next time you quit.': 'Bản cập nhật cũng sẽ tự cài khi bạn thoát app lần tới.',
  'Version {v} is available': 'Đã có phiên bản {v}',
  Download: 'Tải về',

  // Shared UI
  Close: 'Đóng',
  Select: 'Chọn',
  'Search...': 'Tìm kiếm...',
  'No options': 'Không có lựa chọn',
  'Loading {n} more…': 'Đang tải thêm {n}…'
}
export default vi
