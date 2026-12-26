// The newest films, the words of the page and the order of the wall. Loaded between content.js and kit.js.
(() => {
  const C = window.DT_CONTENT;
  const office = C.works.find((w) => w.slug === 'urologist');
  Object.assign(office, { slug: 'urologist-v2', title: { en: 'The Office', vi: 'Phòng khám' }, text: { en: 'A generated presenter, headline overlays and a live reaction.', vi: 'Người dẫn tạo bằng AI, tiêu đề nổi và khung phản ứng.' } });
  C.works.push(
    { slug: 'mamas-cross', style: 'drama', aspect: 'p', title: { en: 'Mama’s Cross', vi: 'Cây thánh giá của mẹ' }, text: { en: 'A boy tries to pawn the last thing his mother left him.', vi: 'Một cậu bé mang cầm món đồ cuối cùng mẹ để lại.' } },
    { slug: 'the-auntie', style: 'drama', aspect: 'p', title: { en: 'Sweet Potato Pie', vi: 'Chiếc bánh khoai lang' }, text: { en: 'She brings a pie to the cookout and ends up alone in her car.', vi: 'Bà mang bánh tới bữa tiệc sân vườn, rồi ngồi một mình trong xe.' } },
    { slug: 'barefoot-only', style: 'drama', aspect: 'p', title: { en: 'Barefoot Only', vi: 'Chỉ được đi chân trần' }, text: { en: 'One pool rule, one pointed finger, and everybody looks down.', vi: 'Một nội quy hồ bơi, một ngón tay chỉ, và mọi người cùng nhìn xuống.' } },
    { slug: 'the-dance', style: 'drama', aspect: 'p', title: { en: 'The Dance', vi: 'Điệu nhảy' }, text: { en: 'A shoe comes off in the middle of the party.', vi: 'Một chiếc giày tuột ra ngay giữa bữa tiệc.' } },
    { slug: 'trapped-sugar', style: 'xray', aspect: 'p', title: { en: 'Trapped Sugar', vi: 'Đường bị mắc kẹt' }, text: { en: 'A skeleton with a belly shows what goes on inside it.', vi: 'Bộ xương bụng bự cho xem chuyện gì diễn ra bên trong.' } },
    { slug: 'sixty-days', style: 'xray', aspect: 'p', title: { en: 'Sixty Days', vi: 'Sáu mươi ngày' }, text: { en: 'Two see-through bodies side by side, with a tiny doctor as the host.', vi: 'Hai cơ thể trong suốt đứng cạnh nhau, và một bác sĩ tí hon dẫn chuyện.' } },
    { slug: 'nineteen-years', style: 'ugc', aspect: 'p', title: { en: 'Nineteen Years', vi: 'Mười chín năm' }, text: { en: 'A husband at the kitchen table tells the story of one phone call.', vi: 'Người chồng ngồi ở bàn bếp kể về một cuộc điện thoại.' } },
    { slug: 'before-they-file', style: 'ugc', aspect: 'p', title: { en: 'Before They File', vi: 'Trước khi nộp đơn' }, text: { en: 'A calm man in a suit on what couples do before a divorce.', vi: 'Người đàn ông mặc vest điềm tĩnh kể về các cặp đôi trước khi ly hôn.' } },
    { slug: 'leaking-eyes', style: 'explainer', aspect: 'p', title: { en: 'Leaking Eyes', vi: 'Khi mắt mờ dần' }, text: { en: 'A giant eye on a stand, then the world as it sees it.', vi: 'Một con mắt khổng lồ trên giá, rồi thế giới qua chính nó.' } },
    { slug: 'easiest-way-back', style: 'explainer', aspect: 'p', title: { en: 'The Easiest Way Back', vi: 'Lối về dễ nhất' }, text: { en: 'A quiet product film for a one-minute devotional.', vi: 'Phim sản phẩm nhẹ nhàng cho cuốn sách tĩnh nguyện mỗi ngày một phút.' } },
  );
  // English for every first visit, wherever it comes from; Vietnamese only after the visitor presses VI.
  C.lang = 'en';
  // The words of the page: an editor first.
  C.lead = { en: 'I am Dorian, a video editor. AI gives me the footage. <b>More than 400 AI videos made</b> so far, for short ads and YouTube.', vi: 'Tôi là Dorian, video editor. AI cho tôi cảnh quay. Đến nay tôi đã làm <b>hơn 400 video AI</b> cho quảng cáo ngắn và YouTube.' };
  Object.assign(C.ui, { featured: { en: 'Recent Films', vi: 'video gần đây' }, note: { en: 'A curated selection of our work.', vi: 'Tuyển chọn từ các dự án đã làm.' } });
  C.about = { en: 'Claude Code and Codex write the prompts, MCP sends each shot to the model that suits it, and I cut the best takes by hand.', vi: 'Claude Code và Codex soạn prompt, MCP gửi từng cảnh tới model hợp với nó, rồi tôi tự tay dựng những bản đẹp nhất.' };
  C.flow = [
    { label: { en: 'Prep', vi: 'Chuẩn bị' }, names: ['Claude Code', 'Codex', 'MCP'] },
    { label: { en: 'Generation', vi: 'Tạo cảnh' }, names: ['Higgsfield', 'Seedance', 'ElevenLabs', 'Revana', 'Kling', 'Muse', 'Nano Banana'] },
    { label: { en: 'Editing', vi: 'Dựng phim' }, names: C.tools.edit },
    { label: { en: 'Skills', vi: 'Kỹ năng' }, names: ['Sound design', 'VFX', { en: 'Compositing', vi: 'Ghép cảnh' }, 'Motion graphics'] },
  ];
  // Which tools one shot passes through, for the wire; every AI tool gets its turn, in the order of the list
  C.routes = [
    ['Claude Code', 'Higgsfield', 'Premiere Pro', 'Sound design'], ['Codex', 'Seedance', 'After Effects', 'Compositing'], ['Claude Code', 'ElevenLabs', 'Audition', 'Sound design'], ['Codex', 'Revana', 'CapCut', 'Motion graphics'],
    ['Claude Code', 'Kling', 'Premiere Pro', 'VFX'], ['Codex', 'Muse', 'After Effects', 'Motion graphics'], ['Claude Code', 'Nano Banana', 'Photoshop', 'Compositing'],
  ];
  C.social = [
    ['Telegram', 'https://t.me/dorian_tran'], ['WhatsApp', 'https://wa.me/84355023845'],
    ['Instagram', 'https://www.instagram.com/mits.su_/'], ['Facebook', 'https://www.facebook.com/tuanhiep331/'],
  ];
  // Films whose cover and preview come from this folder instead of the shared storage: their first scene does not suit the wall.
  C.covers = ['selfie-talk'];
  // Hand-set rows for a style's column, so its first film stands out.
  C.rows = { ugc: [1, 2, 1] };
  // Wall order: by style, in the order of the filter bar; inside a style, neighbours differ in colour.
  C.order = ['the-flood', 'over-78', 'little-follicle', 'webshooters', 'sleipnir', 'pencil-sketch', 'fox-genetics', 'the-dance',
    'selfie-talk', 'mamas-cross', 'sixty-days', 'trapped-sugar', 'whiteboard', 'mistaken-for-older', 'nineteen-years', 'dolores',
    'louisiana', 'the-grave', 'barefoot-only', 'hp-fallout', 'skeleton-guarantee', 'leaking-eyes', 'the-auntie', 'only-feet',
    'rammbrunnen', 'before-they-file', 'bald-spot-party', 'skeleton-scam', 'face-id', 'grandpas-toe', 'easiest-way-back', 'urologist-v2'];
  const rank = (w) => C.styles.findIndex((s) => s.id === w.style);
  C.works.sort((a, b) => rank(a) - rank(b) || C.order.indexOf(a.slug) - C.order.indexOf(b.slug));
})();
