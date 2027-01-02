# Nguồn tài nguyên hình ảnh — Hồ Sơ 13: Tập 1 (Nhà Hát Màn Đen)

Toàn bộ tài nguyên mới cho đợt nâng cấp hình ảnh "Như Thật" được **tạo hoàn toàn bằng mã nguồn (procedural PBR textures, Sobel normal/roughness/AO synthesis, procedural studio/noir IBL cubemap, custom GLSL volumetric shader và hình học 3D thủ tục)** và **tận dụng 100% tài nguyên sẵn có trong dự án** (0 file tải từ bên ngoài, không dùng thương hiệu hay tài sản có bản quyền).

## Tài nguyên gốc trong dự án được tái sử dụng & nâng cấp PBR
- `public/3d/foyer/khoa.glb` — Model 3D nhân vật Khoa (giữ nguyên mesh/animation, nâng cấp vật liệu PBR da/mắt/vải/giày & bật đổ bóng).
- `public/3d/office/hoa_seated.glb` — Model 3D nhân vật Bà Hòa (nâng cấp vật liệu PBR & đổ bóng thật).
- `public/3d/office/van_standing.glb` — Model 3D nhân vật Bà Vân (nâng cấp vật liệu PBR & đổ bóng thật).
- `public/3d/foyer/*.webp` và `public/3d/auditorium/*.webp` — Bộ ảnh màu & normal gốc của dự án, được tổng hợp bổ sung bản đồ normal nổi khối, bản đồ roughness/AO biến thiên đa tỉ lệ và lớp sheen/clearcoat bằng mã nguồn tại runtime (`js/3d/pbr-materials.js`).
- `assets/3d/phuc-mirror-silhouette.webp` — Bóng Phúc trong gương Phòng 13 (giữ nguyên ảnh gốc, kết hợp lớp kính nứt PBR Fresnel phía trước).
