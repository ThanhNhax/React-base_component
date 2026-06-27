import { execSync } from 'child_process';

console.log("🔄 Đang khôi phục các file bị xóa nhầm...");

try {
    // Lấy danh sách các file đã bị xóa trong Git (chưa commit)
    const deletedFiles = execSync('git ls-files --deleted', { encoding: 'utf8' })
        .trim()
        .split('\n')
        .filter(f => f.length > 0);

    if (deletedFiles.length === 0) {
        console.log("✅ Không tìm thấy file nào bị xóa cần khôi phục!");
    } else {
        console.log(`Tìm thấy ${deletedFiles.length} file bị xóa. Đang khôi phục...`);
        
        // Khôi phục từng file
        for (const file of deletedFiles) {
            try {
                execSync(`git checkout -- "${file}"`);
                console.log(`✅ Khôi phục thành công: ${file}`);
            } catch (err) {
                console.error(`❌ Lỗi khi khôi phục ${file}:`, err.message);
            }
        }
        console.log("\n✨ Đã khôi phục hoàn tất! Xin lỗi bạn vì sự cố thuật toán của mình lúc nãy nha 😭");
    }
} catch (error) {
    console.error("❌ Lỗi khi chạy lệnh Git:", error.message);
}
