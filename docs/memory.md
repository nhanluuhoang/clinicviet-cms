## User

- Giao tiếp tiếng Việt, thay đổi gọn; không thêm test frontend nếu không được yêu cầu.

## Project

- ClinicViet CMS dùng React 19, TypeScript, Vite, TanStack Router/Query và shadcn/ui; API qua `VITE_APP_API_URL`. Tên kỹ thuật và browser storage key dùng `clinicviet`, còn thư mục checkout vẫn là `iclinic-*`; đổi key trực tiếp, không tạo migration. CMS và hai landing dùng chung favicon C–V, đồng bộ với logo chính ClinicViet.

## Architecture

- `/settings/ai` shows MCP connection status and consent for clinic staff. The AI conversation takes place in the connected AI client. The CMS uses its authenticated session to authorize and revoke connections. `/settings/ai-draft` opens authorized review payloads in the existing queue, inventory and post forms.

- Super-admin `/system/clinic-statistics` uses server pagination/search/sorting via `/statistics/clinics/monthly`, with URL-backed month/page/pageSize/filter/sort; month defaults to UTC+7. API total counts matching clinics; totalExaminations supplies the summary across all matching clinics, independent of the current page. The four metrics retain zero values: completed visits by completedAt and invoice revenue/medicine sales/saved medicine cost by issuedAt.

- Tenant, system-user, trial-request, medicine, stock/batch/document and template tables load only the current API page, including server filters/sort/count. All table instances disable multi-sort; useTableUrlState uses one sort field, defaults to createdAt desc, and resets to page 1 on sort changes. Inventory totals come from /medicines/stock/statistics; batch breakdowns and medicine/template/history pickers load more on demand. Excel exports collect all filtered pages only on click. Stocktakes collect batches only for the explicitly selected medicine; template application fetches only its medicine IDs. Tenant dropdowns use lightweight /tenants/options.

- Prescription dialogs load their content on first open. Service tabs mount on first visit and stay mounted afterward to preserve each tab's draft. VideoPlayer loads hls.js only when native HLS is unavailable. Both playback paths retain position/play intent across at most three automatic recoveries per mounted source, wait for online when offline, and offer manual retry after failure; timers/listeners/imports are cancelled on unmount. HLS 4xx errors except 408/429 do not trigger automatic recovery.

- Video upload accepts the BE 202/jobId response and polls /videos/uploads/:id every two seconds until saved media is ready (30-minute limit), preserving the existing uploading/save guard. Legacy synchronous responses still work, so CMS may deploy before the async-video BE.

- TanStack Query defaults for diagnoses, medicineInstructions, prescription-templates, vaccination-staff, posts, landing-config, master-data, tenants and support-requests/tenant-options use staleTime 15 minutes, gcTime 30 minutes and refetch stale data on mount/focus/reconnect. Tenant-specific catalog/template/post/website keys include tenant/role (master-data and staff options use tenant). Successful writes invalidate related lists/pickers; staff writes also invalidate vaccination-staff, clinic name changes invalidate website/clinic options. Login/logout clear the memory-only query cache. Stock, medicine search, queue and transactional queries retain short defaults.

- Diagnosis/medicine instruction suggestion popups show one flat list without common/private headings. Use modal Popover inside prescription/template dialogs so the portal remains scrollable under the dialog scroll lock; constrain content height to Radix available height with a shrinking Command and fixed load-more action.

- Medicine instruction catalogs follow diagnosis scope/permissions at /medicine-instructions and /system/medicine-instructions. MedicineInstructionInput searches common plus own-clinic entries from the API, preserves free text (255 characters) and the document preview in prescriptions/templates. The former master-data settings editor and hardcoded suggestions are replaced by the catalog.

- Diagnosis catalogs use /diagnoses (common plus own clinic) and /system/diagnoses (Super Admin common entries). Clinic admins/doctors manage only their own entries. DiagnosisInput searches paginated /diagnoses suggestions and retains editable multiline text; clinical history stores text independently of catalog entries.

- MedicalHistory uses one optional appointmentDate (DATE) for the next examination/vaccination appointment. Migration 20261023010000_unify_appointment_date renames nextDoseDate and preserves existing vaccine dates. The read-only /reminders page reads appointmentDate with staff access, URL filters and server pagination; dateFrom defaults to today only when absent, while an explicit empty string/reset clears the date filter; there is no separate reminder/contact/attendance state.

- Tenant subscriptions use ACTIVE/EXPIRED/SUSPENDED with one usage expiry (`subscriptionEndsAt`); creation defaults to ACTIVE and requires an expiry. No TRIAL option or trial date columns. Trial requests/referrals remain separate. Expiry notices use localized plan names without BASIC/PLUS/PRO codes.

- Reuse react-i18next `useTranslation()/t()` in components and the exported `i18n` instance for module-level labels/schema error callbacks. Shared label getters/options must update on language changes; memoized translated content depends on `t`. Vietnamese/English resources live in `src/locales/{vi,en}/translation.json`; Zod defaults and `getLocale()` follow the selected language. Axios sends Accept-Language; language switchers are hidden in Header and AuthLayout. Preserve stored/user-entered values when translating labels.

- `/invoices` is a read-only staff invoice list with a final print action (A4/A5/80mm/58mm), sharing the queue print template (internal payment receipt with clinic name/address, goods/services table and signatures; optional medicine names/quantities; billed totals come from saved invoice amounts, never current catalog prices), using `UrlDataTable` and `DatePickerInput`. Audit columns are hidden by default and can be enabled through desktop column options. Defaults to today's issuance date; reset clears date and all filters. Search covers invoice code/patient name/phone; service type is a single-choice filter. Shows consultation and medicine charges, plus one service-fee group containing the service charge and up to three named extra fees. Desktop shows the combined service-fee total with a popover breakdown; mobile keeps the inline breakdown. Items with no label and zero amount are omitted; mobile hides the group when empty. All list queries are server-paginated and tenant-scoped; there is no creator filter or creator-options API.

- Both account menus link directly to clinic information (`/settings/tenant`, tenant admins only). "Giới thiệu cho bạn bè" opens a name/phone-only referral form for tenant staff; it explains the one-month reward on a successful purchase. Referral leads share the trial requests list with source/referrer details and a source filter. Purchase confirmation and reward extension are handled manually by the owner; no automatic reward workflow.

- Function search opens pages only via the shared Header button or Ctrl/Cmd+K. Search and sidebar share `useNavigationGroups` for role/plan visibility; navigation checks explicit roles so Super Admin sees only the flat System group, while access-control permissions retain the Super Admin bypass; searchable destinations come from `sidebarData`. Search supports Vietnamese without diacritics and aliases for reports/settings.

- System support handles both tenant tickets and guests from the main landing. SupportRequest.tenant/tenantId are nullable; guest contactName/contactEmail/contactPhone/organization identify the sender. guestReply distinguishes guest messages from deleted staff accounts. Guest replies/status history are visible on the landing; guests revisit using cookies/private links, with no email notifications or grouping by email.
- Trang `/system/users` cho Super Admin đặt lại mật khẩu từng tài khoản bằng hộp thoại riêng; đổi thành công sẽ đăng xuất các phiên hiện tại của tài khoản đó.

- Tính năng ở `src/features/`, route ở `src/routes/_authenticated/`; API và kiểu dữ liệu nằm trong `api.ts` của feature, gọi qua `src/lib/axios.ts`. Interceptor trả `response.data`, giữ `AxiosError` để nhận diện 401; CSRF lấy từ `/auth/csrf` và gửi cho request ghi.
- Master data uses direct useQuery calls keyed by ['master-data', tenantId] in settings, days off and prescription forms; inherit the 15-minute CMS policy alongside backend cache. Mutations invalidate ['master-data']; do not introduce a dedicated master-data hook.
- PATCH medical history gửi đủ các danh sách media còn giữ, kể cả mảng rỗng; bỏ trường nghĩa là không đổi. Nhận HLS MIME `application/vnd.apple.mpegurl` là video. Bỏ media cũ chỉ sửa draft đến lúc Save; DELETE và dọn khi đóng dialog chỉ áp dụng upload mới. Giới hạn 5 ảnh, 5 PDF, 1 video.
- PrescriptionDialog dùng chung ba tab EXAMINATION/PHARMACY/VACCINATION; mỗi tab giữ form và chi phí riêng, chỉ gửi tab mở. Nhớ tab gần nhất theo user trong localStorage, không lưu dữ liệu bệnh nhân. Sửa phiếu mở đúng loại đã lưu và khóa hai tab khác; PATCH theo history.id, refresh medical histories. Hồ sơ không có prescription chỉ sửa thông tin hồ sơ, ẩn thuốc và chi phí. Phí khám chỉ áp dụng EXAMINATION.
- Vaccination API dùng trường phẳng; `getVaccinationFields` đổi ngày DB sang `YYYY-MM-DD`. Form hiện dấu hiệu sinh tồn, mũi/liều/đường/vị trí/người tiêm và các ngày; người tiêm từ `/users/staff-options`, mặc định user hiện tại, ngày tiêm mặc định hôm nay local, sửa phiếu giữ dữ liệu cũ.
- Landing config và posts dùng API thật. Ảnh bài viết có thumbnail public, ảnh bệnh nhân cần kiểm soát truy cập. Template đơn thuốc chỉ tải thuốc và tùy chọn hướng dẫn khi mở dialog; landing config chỉ tải bài viết công khai khi mở bộ chọn và vẫn giữ `featuredPostIds` khi đóng. Lập phiếu và template dùng `MedicineInstructionInput`: nhập tự do tối đa 255 ký tự, gợi ý theo buổi dùng, xem trước câu hiển thị; không báo lỗi riêng khi để trống.
- Settings/tenant hiển thị dung lượng đã dùng theo ảnh/PDF/video từ `storage` trong `/tenants/me`. `/system/tenants` cho Super Admin sửa ghi chú nội bộ và xem dung lượng đã dùng của phòng khám.

## Convention

- Resource lists preserve the API default createdAt descending order when URL sort is absent; do not override it with initialSorting by name, expiry date or document date. Explicit user sorting and internal workflow/calculation ordering remain separate.

- Node.js is pinned to 26.12.1 in `.nvmrc` and staging/production CI.

- Price and quantity fields use shared `NumberInput` (`src/components/number-input.tsx`) for immediate locale grouping. `onValueChange` emits an unformatted numeric string; callers retain their existing number/empty conversion. Preserve native min/max/step validation and forward refs for React Hook Form.

- Inventory document tabs (receipts/issues/stocktakes) use URL-backed dateFrom/dateTo filters on the document date. Stock/batch Excel exports use all filtered, sorted rows before pagination; preserve identifiers as text and quantities/amounts as numbers. ExcelJS loads only when exporting.


- Mobile table expanders (`expand`/`expander`) fill the remaining action-row width with a 44px touch height in `MobileDataCards`; adjacent actions remain independent.

- Inventory/medicine create requests omit code: BE generates decimal Snowflake strings without prefixes. CMS displays/searches raw codes without adding or parsing prefixes; historical data is not migrated. Disposal sends kind=DISPOSAL to /stock-takes with countedQty=0. Keep code fields only in responses.

- Goods receipt entry treats supplier invoice number and batch number as optional; placeholders explain that blanks are generated by the backend. Keep response numbers required and do not generate these identifiers in CMS.

- PDF uploads are limited to 3 MB per file; keep validation and error/help text aligned across CMS and API.

- Shared toast defaults: top-right on desktop, top-center below 768px, with top safe-area spacing. Keep placement in `src/components/ui/sonner.tsx`.

- CMS bundles Inter/Manrope through `@fontsource-variable` CSS imports in `src/styles/index.css` (including Vietnamese and Inter italic). Font assets must load from the same origin for production CSP; do not add Google Fonts CDN links. Families in `theme.css` use unquoted generic fallbacks. `FontProvider` maps settings to literal Tailwind class names so font utilities are emitted in production builds.

- Video uploads share `src/lib/video-upload.ts` for phone MIME/extension selection and empty/octet-stream normalization. Use `VideoPlayer` for authenticated native HLS/hls.js playback in previews and medical histories.

- Photo uploads share `src/lib/image-upload.ts` for JPG/JPEG, PNG, WebP and HEIC/HEIF MIME/extension selection; normalize empty/octet-stream MIME types before validation and upload. Backend converts photos to WebP; retain the 5 MB upload limit.

- Form popups use `DialogFormContent` with `DialogBody` containing the header and a sibling `DialogFooter`: fullscreen on mobile, constrained width on desktop. Mobile scrolls the entire popup, including header and actions; desktop pins only the footer actions while header and body scroll together. Keep submit buttons associated through `form`/`id`. Use CSS classes only, without viewport resize effects. Master-data retains Sheet with the same responsive layout.

- List toolbars share `DataTableToolbar`: full-width search inputs on mobile, 32px controls, wrapping filters/dates, and desktop-only column visibility (`sm` and up). Use Vietnamese `Xóa bộ lọc`, shown only for a non-empty search/filter, including an active date. Custom date and multi-search pages use toolbar children/searchFields plus hasExtraFilters/onReset; clear pending debounced search when resetting.

- Mật khẩu mới (nhân viên, bệnh nhân, system user) dài 8–20 ký tự, không ép chữ/số; đăng nhập và kiểm tra mật khẩu cũ vẫn hỗ trợ tài khoản cũ. `SUPER_ADMIN` có toàn quyền; tenant admin theo vai trò và gói. Không sửa vai trò PATIENT/USER qua form nhân sự.
- Trang lỗi đầy đủ 401/403/404/500/503 chỉ có nút sign-in dùng chung: xóa auth CMS, hủy query/clear cache rồi tới `/sign-in`, không logout API session; lỗi nhúng giữ layout gọn. API error do interceptor toast một lần; `showRequestError(error, fallback)` chỉ hiện fallback khi API không có message; lỗi nhập liệu toast tại chỗ.
- Danh sách dùng `UrlDataTable`: toolbar chứa filter, tìm kiếm/lọc/sort/phân trang theo URL, action column luôn cuối, desktop/mobile chung visibility; `columnId` khớp cột và `searchKey`/schema khớp URL. Dùng radio cho chọn một, checkbox cho nhiều, `mobileLabels` khi nhãn theo ngữ cảnh khác. Nút filter chọn một là nút icon tròn. Resource page giữ layout ở `index.tsx`, table/columns/actions/dialog/forms trong `components/`, state form phức tạp trong `hooks/`; settings form đặt cạnh entry point.
- Audit dùng `withAuditColumns` và `DataTableViewOptions`; createdAt/createdBy/updatedAt/updatedBy mặc định ẩn qua `defaultAuditVisibility`, kể cả bảng mobile và prescription/invoice chi tiết. API trả creator/updater với fullName; giữ quan hệ, actor UUID và audit của template khi map dữ liệu, inventory có fallback creator.userName.
- Input bắt buộc dùng `Label required`/`FormLabel required`; điều kiện phụ thuộc mode/gói. Form tenant chỉ hiện subdomain cho PRO; chuyển sang PLUS xóa trường trên form, còn PLUS đã có subdomain không bị xóa bởi sửa đổi khác. CMS không sinh mã phòng khám: BE sinh khi tạo tenant; duyệt trial nhập mã. Nhãn plan/subscription/role ở `src/config/`, trạng thái trial ở feature `data.ts`.
- Ngày lọc medical history mặc định hôm nay chỉ khi URL thiếu date; `date=''` và Reset xóa lọc, không gửi date lên API. Form ngày dùng `DatePickerInput`; `Calendar` mặc định `fixedWeeks=true` để giữ chiều cao popup khi chuyển tháng. Hàm dùng chung ở `src/lib/utils.ts`; dashboard dùng `formatNumber` và các pattern kỳ thống kê tại đây. Dùng TanStack Query/invalidate sau mutation; chạy `pnpm build` để kiểm tra.
- Trang lịch sử khám đặt action cập nhật trong menu ba chấm cột cuối cho `PRESCRIBER_ROLES`; prescription giữ tab coordination ở `index.tsx`, logic form ở `hooks/use-service-prescription-form.ts`, UI trong `components/`, kiểu/hằng số ở `types.ts` và `data/`.
- Dev port 5173 với strictPort; khi API loopback, `API_URL` đổi thành `/api` qua Vite proxy để request cùng origin, production giữ URL API cấu hình.
