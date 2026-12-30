require('dotenv').config();
const mongoose = require('mongoose');
const Lead = require('../models/lead.model');

const leadsData = [
  {
    fullName: 'Trần Bảo Nam',
    phone: '0912 345 689',
    email: 'baonam.tran@gmail.com',
    majorCode: '7480201',
    majorName: 'Công nghệ thông tin',
    notes: 'Quan tâm xét tuyển học bạ và mức học bổng đầu vào.',
    status: 'new',
    submittedAt: new Date('2026-11-21T09:40:00+07:00'),
    portalSyncKey: 'tt_admin_leads_2026',
  },
  {
    fullName: 'Lê Hoàng Yến',
    phone: '0988 776 554',
    email: 'hoangyen.le@gmail.com',
    majorCode: '7480107',
    majorName: 'Trí tuệ nhân tạo',
    notes: 'Đã trao đổi về tổ hợp A00, A01, D01 và chỉ tiêu xét tuyển.',
    status: 'contacted',
    submittedAt: new Date('2026-11-22T15:20:00+07:00'),
    portalSyncKey: 'tt_admin_leads_2026',
  },
  {
    fullName: 'Nguyễn Minh Đức',
    phone: '0904 123 998',
    email: 'minhduc.nguyen@gmail.com',
    majorCode: '7340101',
    majorName: 'Quản trị kinh doanh',
    notes: 'Đã xác nhận hồ sơ đăng ký xét tuyển trực tuyến.',
    status: 'enrolled',
    submittedAt: new Date('2026-11-21T11:05:00+07:00'),
    portalSyncKey: 'tt_admin_leads_2026',
  },
  {
    fullName: 'Phạm Thu Thảo',
    phone: '0971 889 002',
    email: 'thuthao.pham@gmail.com',
    majorCode: '7480103',
    majorName: 'Kỹ thuật phần mềm',
    notes: 'Hỏi thêm về nội dung đào tạo phần mềm và cơ hội thực tập.',
    status: 'new',
    submittedAt: new Date('2026-11-20T16:45:00+07:00'),
    portalSyncKey: 'tt_admin_leads_2026',
  },
];

async function seedLeads() {
  const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;
  if (!mongoUri) {
    throw new Error('Thiếu MONGODB_URI hoặc MONGO_URI trong file .env');
  }

  await mongoose.connect(mongoUri);

  for (const item of leadsData) {
    await Lead.updateOne(
      { email: item.email, majorCode: item.majorCode },
      { $set: item },
      { upsert: true }
    );
  }

  const total = await Lead.countDocuments();
  const needContact = await Lead.countDocuments({ status: { $in: ['new', 'contacted'] } });
  const enrolled = await Lead.countDocuments({ status: 'enrolled' });

  console.log(`Seed leads xong. Tổng: ${total} | Cần liên hệ: ${needContact} | Đã nộp hồ sơ: ${enrolled}`);
  await mongoose.disconnect();
}

seedLeads().catch((err) => {
  console.error('Lỗi seedLeads:', err);
  process.exit(1);
});
