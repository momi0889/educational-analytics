const Student      = require('../models/Student');
const Grade        = require('../models/Grade');
const Lesson       = require('../models/Lesson');
const Attendance   = require('../models/Attendance');
const { createNotification } = require('../services/notificationService');

// ─── Intent detection ────────────────────────────────────────────────────────
const detect = (msg) => {
  const t = msg.toLowerCase();
  const has = (...words) => words.some(w => t.includes(w));

  if (has('schedule', 'dars qo', 'dars bel', 'extra lesson', 'qoshimcha dars', 'дополнительный урок', 'расписание'))
    return 'schedule_lesson';
  if (has('risk', 'xavf', 'at risk', 'atris', 'риск', 'xavfli', 'danger'))
    return 'risk_students';
  if (has('attend', 'davomat', 'посещаем', 'присутств', 'absent', 'kelmagan'))
    return 'attendance';
  if (has('grade', 'baho', 'оценка', 'score', 'ball', 'marks', 'result'))
    return 'grades';
  if (has('stat', 'overview', 'umumiy', 'обзор', 'summary', 'dashboard', 'nechta', 'сколько'))
    return 'system_stats';
  if (has('forecast', 'predict', 'bashorat', 'прогноз', 'trend', 'future'))
    return 'forecast';
  if (has('recommend', 'tavsiya', 'рекоменд', 'advice', 'maslahat', 'nima qil'))
    return 'recommendations';
  if (has('help', 'yordam', 'помощь', 'nima qila', 'что умеешь', 'imkoniyat'))
    return 'help';
  if (has('teacher', 'o\'qituvchi', 'учитель', 'ustoz'))
    return 'teachers';
  if (has('group', 'guruh', 'группа', 'class', 'sinf'))
    return 'groups';
  if (has('top', 'eng yaxshi', 'лучших', 'best', 'yaxshi', 'otlichnik'))
    return 'top_students';
  if (has('lesson', 'dars', 'урок', 'schedule list', 'darlar'))
    return 'lessons';
  if (has('salom', 'hello', 'hi', 'привет', 'assalom', 'hey'))
    return 'greeting';
  return 'general';
};

// ─── Language detection ───────────────────────────────────────────────────────
const detectLang = (msg) => {
  if (/[а-яё]/i.test(msg)) return 'ru';
  if (/[а-яё]|salom|qil|ber|xavf|dars|baho|talaba|guruh|nechta|kopmi/i.test(msg)) return 'uz';
  return 'en';
};

// ─── Response builders ────────────────────────────────────────────────────────
const fmt = {
  en: { students: 'students', atRisk: 'at-risk', avgGrade: 'Avg Grade', avgAtt: 'Avg Attendance', total: 'Total', high: 'High', med: 'Medium', low: 'Low' },
  uz: { students: 'talaba', atRisk: 'xavfli', avgGrade: "O'rtacha baho", avgAtt: "O'rtacha davomat", total: 'Jami', high: 'Yuqori', med: "O'rta", low: 'Past' },
  ru: { students: 'студентов', atRisk: 'в зоне риска', avgGrade: 'Средняя оценка', avgAtt: 'Посещаемость', total: 'Всего', high: 'Высокий', med: 'Средний', low: 'Низкий' }
};

const buildResponse = async (intent, msg, lang) => {
  const L = fmt[lang] || fmt.en;

  switch (intent) {

    case 'greeting': {
      const hour = new Date().getHours();
      const greet = hour < 12 ? { en: 'Good morning', uz: 'Xayrli tong', ru: 'Доброе утро' }
                  : hour < 18 ? { en: 'Good afternoon', uz: 'Xayrli kun', ru: 'Добрый день' }
                              : { en: 'Good evening', uz: 'Xayrli kech', ru: 'Добрый вечер' };
      const r = { en: `${greet.en}! I'm **EduBot**, your AI assistant for EduAnalytics.\n\nI can help you with:\n• At-risk student lists\n• Scheduling extra lessons\n• Grade & attendance stats\n• Forecasting & recommendations\n\nWhat can I help you with?`,
                  uz: `${greet.uz}! Men **EduBot** — EduAnalytics tizimining AI assistentiman.\n\nMen quyidagilarda yordam bera olaman:\n• Xavfli talabalar ro'yxati\n• Qo'shimcha dars rejalashtirish\n• Baho va davomat statistikasi\n• Bashorat va tavsiyalar\n\nNima yordam kerak?`,
                  ru: `${greet.ru}! Я **EduBot** — AI-ассистент EduAnalytics.\n\nЯ могу помочь с:\n• Списком студентов в зоне риска\n• Назначением дополнительных уроков\n• Статистикой оценок и посещаемости\n• Прогнозами и рекомендациями\n\nЧем могу помочь?` };
      return { text: r[lang] || r.en, suggestions: ['Risk students', 'System stats', 'Schedule lesson', 'Attendance'] };
    }

    case 'system_stats': {
      const [total, statusAgg, gradeAgg, attAgg, lessons] = await Promise.all([
        Student.countDocuments({ isActive: true }),
        Student.aggregate([
          { $match: { isActive: true } },
          { $group: { _id: '$status', c: { $sum: 1 } } }
        ]),
        Grade.aggregate([{ $group: { _id: null, avg: { $avg: '$score' } } }]),
        Attendance.aggregate([
          { $group: { _id: null, total: { $sum: 1 },
            present: { $sum: { $cond: [{ $in: ['$status', ['present','excused']] }, 1, 0] } }
          }}
        ]),
        Lesson.countDocuments({ status: 'scheduled', date: { $gte: new Date() } })
      ]);

      const statMap = Object.fromEntries(statusAgg.map(s => [s._id, s.c]));
      const avgGrade = gradeAgg[0]?.avg?.toFixed(1) ?? 'N/A';
      const attRate  = attAgg[0] ? Math.round((attAgg[0].present / attAgg[0].total) * 100) : 0;

      const r = {
        en: `**System Overview**\n\n📊 **Students:** ${total.toLocaleString()} active\n📈 **Avg Grade:** ${avgGrade}/100\n📅 **Attendance Rate:** ${attRate}%\n📚 **Upcoming Lessons:** ${lessons}\n\n**Status Breakdown:**\n• 🔴 Risk: ${statMap.risk ?? 0}\n• 🟠 Needs Attention: ${statMap.needs_attention ?? 0}\n• 🟡 Declined: ${statMap.declined ?? 0}\n• 🟢 Improved: ${statMap.improved ?? 0}\n• 🔵 Stable: ${statMap.stable ?? 0}\n\nTotal at-risk students needing intervention: **${(statMap.risk ?? 0) + (statMap.needs_attention ?? 0) + (statMap.declined ?? 0)}**`,
        uz: `**Tizim ko'rsatkichlari**\n\n📊 **Talabalar:** ${total.toLocaleString()} aktiv\n📈 **O'rt. baho:** ${avgGrade}/100\n📅 **Davomat:** ${attRate}%\n📚 **Kelgusi darslar:** ${lessons}\n\n**Status bo'yicha:**\n• 🔴 Xavfli: ${statMap.risk ?? 0}\n• 🟠 Diqqat kerak: ${statMap.needs_attention ?? 0}\n• 🟡 Pasaygan: ${statMap.declined ?? 0}\n• 🟢 Yaxshilangan: ${statMap.improved ?? 0}\n• 🔵 Barqaror: ${statMap.stable ?? 0}\n\nJami aralashish kerak: **${(statMap.risk ?? 0) + (statMap.needs_attention ?? 0) + (statMap.declined ?? 0)}** talaba`,
        ru: `**Обзор системы**\n\n📊 **Студентов:** ${total.toLocaleString()} активных\n📈 **Средняя оценка:** ${avgGrade}/100\n📅 **Посещаемость:** ${attRate}%\n📚 **Предстоящих уроков:** ${lessons}\n\n**По статусам:**\n• 🔴 Риск: ${statMap.risk ?? 0}\n• 🟠 Требует внимания: ${statMap.needs_attention ?? 0}\n• 🟡 Снижение: ${statMap.declined ?? 0}\n• 🟢 Улучшение: ${statMap.improved ?? 0}\n• 🔵 Стабильные: ${statMap.stable ?? 0}\n\nВсего нуждаются во вмешательстве: **${(statMap.risk ?? 0) + (statMap.needs_attention ?? 0) + (statMap.declined ?? 0)}**`
      };
      return { text: r[lang] || r.en, suggestions: ['Risk students', 'Schedule lessons', 'Attendance details', 'Top students'] };
    }

    case 'risk_students': {
      const students = await Student.find(
        { isActive: true, status: { $in: ['risk', 'needs_attention', 'declined'] } },
        'firstName lastName studentId group year status assignedTeacher recommendations'
      ).sort({ status: 1, lastUpdated: -1 }).limit(10);

      const total = await Student.countDocuments({ isActive: true, status: { $in: ['risk', 'needs_attention', 'declined'] } });

      if (!students.length) {
        return { text: lang === 'uz' ? '✅ Hozirda xavfli talabalar yo\'q!' : lang === 'ru' ? '✅ Нет студентов в зоне риска!' : '✅ No at-risk students currently!',
                 suggestions: ['System overview', 'Attendance stats', 'Top students'] };
      }

      const statusIcon = { risk: '🔴', needs_attention: '🟠', declined: '🟡' };
      const list = students.map((s, i) =>
        `${i + 1}. ${statusIcon[s.status] || '⚪'} **${s.firstName} ${s.lastName}** (${s.studentId})\n   Group: ${s.group} · Year ${s.year} · Teacher: ${s.assignedTeacher || 'Unassigned'}\n   Status: ${s.status.replace('_', ' ')}`
      ).join('\n\n');

      const r = {
        en: `**At-Risk Students (${total} total, showing top 10)**\n\n${list}\n\n💡 *Go to Risk Monitor page to view all details and schedule extra lessons.*`,
        uz: `**Xavfli talabalar (jami ${total} ta, 10 tasi ko'rsatildi)**\n\n${list}\n\n💡 *Batafsil ma'lumot va dars rejalash uchun Risk Monitor sahifasiga o'ting.*`,
        ru: `**Студенты в зоне риска (всего ${total}, показаны 10)**\n\n${list}\n\n💡 *Перейдите в Risk Monitor для подробной информации и назначения уроков.*`
      };
      return { text: r[lang] || r.en, suggestions: ['Schedule lesson for risk', 'Risk statistics', 'Recommendations', 'System stats'] };
    }

    case 'schedule_lesson': {
      // Extract student name or ID from message
      const nameMatch = msg.match(/(?:for|uchun|для)\s+([A-Za-zА-Яа-яёЁ][a-zA-Zа-яА-ЯёЁ]+(?:\s+[A-Za-zА-Яа-яёЁ][a-zA-Zа-яА-ЯёЁ]+)*)/i);
      const idMatch   = msg.match(/STU\d{5}/i);

      let targetStudent = null;
      if (idMatch) {
        targetStudent = await Student.findOne({ studentId: idMatch[0].toUpperCase() });
      } else if (nameMatch) {
        const parts = nameMatch[1].trim().split(/\s+/);
        if (parts.length >= 2) {
          // Both first and last name — use AND for precise match
          targetStudent = await Student.findOne({
            isActive: true,
            $and: [
              { firstName: new RegExp(parts[0], 'i') },
              { lastName: new RegExp(parts[parts.length - 1], 'i') }
            ]
          });
          // Fallback: try just firstName if AND found nothing
          if (!targetStudent) {
            targetStudent = await Student.findOne({
              isActive: true,
              firstName: new RegExp(parts[0], 'i')
            });
          }
          // Fallback: try just lastName
          if (!targetStudent) {
            targetStudent = await Student.findOne({
              isActive: true,
              lastName: new RegExp(parts[parts.length - 1], 'i')
            });
          }
        } else {
          // Single word — search both fields
          targetStudent = await Student.findOne({
            isActive: true,
            $or: [
              { firstName: new RegExp(parts[0], 'i') },
              { lastName: new RegExp(parts[0], 'i') }
            ]
          });
        }
      }

      if (targetStudent) {
        // Always schedule for NEXT week Monday at 14:00
        const today = new Date();
        const dow   = today.getDay(); // 0=Sun .. 6=Sat
        const daysToNextMon = dow === 0 ? 1 : (8 - dow); // e.g. Friday(5) → 3
        const nextMonday = new Date(today);
        nextMonday.setDate(today.getDate() + daysToNextMon);
        nextMonday.setHours(0, 0, 0, 0);

        const nextSunday = new Date(nextMonday);
        nextSunday.setDate(nextMonday.getDate() + 6);
        nextSunday.setHours(23, 59, 59, 999);

        const lessonDate = new Date(nextMonday);
        lessonDate.setHours(14, 0, 0, 0);

        // Check for existing lessons in NEXT WEEK only (ignore this week's lessons)
        const existing = await Lesson.findOne({
          student: targetStudent._id,
          date: { $gte: nextMonday, $lte: nextSunday },
          status: { $ne: 'cancelled' }
        });

        let lessonInfo;
        let newlyCreated = false;
        const teacherName = targetStudent.assignedTeacher || 'Assigned Teacher';
        const dateStr = lessonDate.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });

        if (!existing) {
          await Lesson.create({
            student:     targetStudent._id,
            studentName: `${targetStudent.firstName} ${targetStudent.lastName}`,
            teacherName,
            date:        lessonDate,
            startTime:   '14:00',
            endTime:     '15:30',
            duration:    90,
            subject:     'General Review',
            topic:       'Extra Support Session',
            status:      'scheduled',
            isAutoScheduled: true,
            notes: `Auto-scheduled via EduBot for ${targetStudent.status} student`
          });
          lessonInfo = `✅ **New lesson scheduled:** ${dateStr} at **14:00–15:30**`;
          newlyCreated = true;

          // Push notification to the assigned teacher
          await createNotification({
            type:  'lesson_scheduled',
            title: `📅 Extra Lesson — ${targetStudent.firstName} ${targetStudent.lastName}`,
            body:  `New extra lesson assigned to **${teacherName}** for ${targetStudent.firstName} ${targetStudent.lastName} (${targetStudent.group}, ${targetStudent.studentId}) on ${dateStr} at 14:00. Status: ${targetStudent.status}.`,
            metadata: {
              teacherName,
              studentName: `${targetStudent.firstName} ${targetStudent.lastName}`,
              studentId:   targetStudent.studentId,
              group:       targetStudent.group,
              date:        lessonDate,
              startTime:   '14:00'
            }
          }).catch(() => {});
        } else {
          const exDateStr = new Date(existing.date).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
          lessonInfo = `ℹ️ Already has a next-week lesson on **${exDateStr}** at **${existing.startTime}**`;
        }

        const r = {
          en: `**Extra Lesson — ${targetStudent.firstName} ${targetStudent.lastName}**\n\n${lessonInfo}\n\n📋 Student: ${targetStudent.studentId} · ${targetStudent.group}\n👤 Status: ${targetStudent.status.replace('_',' ')}\n👨‍🏫 Teacher: ${teacherName}\n\n${newlyCreated ? '🔔 *Notification sent to teacher panel.*\n\n' : ''}💡 *View in Schedule page.*`,
          uz: `**${targetStudent.firstName} ${targetStudent.lastName} — Qo'shimcha dars**\n\n${lessonInfo}\n\n📋 ID: ${targetStudent.studentId} · Guruh: ${targetStudent.group}\n👤 Status: ${targetStudent.status.replace('_',' ')}\n👨‍🏫 O'qituvchi: ${teacherName}\n\n${newlyCreated ? "🔔 *O'qituvchi paneliga bildirishnoma yuborildi.*\n\n" : ''}💡 *Schedule sahifasida ko'ring.*`,
          ru: `**${targetStudent.firstName} ${targetStudent.lastName} — Дополнительный урок**\n\n${lessonInfo}\n\n📋 ID: ${targetStudent.studentId} · Группа: ${targetStudent.group}\n👤 Статус: ${targetStudent.status.replace('_',' ')}\n👨‍🏫 Учитель: ${teacherName}\n\n${newlyCreated ? '🔔 *Уведомление отправлено учителю.*\n\n' : ''}💡 *Смотрите на странице Schedule.*`
        };
        return { text: r[lang] || r.en, suggestions: ['View schedule', 'More risk students', 'System stats'] };
      }

      // No specific student — show how to schedule
      const riskStudents = await Student.find(
        { isActive: true, status: { $in: ['risk', 'needs_attention'] } },
        'firstName lastName studentId group status'
      ).limit(5);

      const studentList = riskStudents.map(s => `• **${s.firstName} ${s.lastName}** (${s.studentId}) — ${s.status}`).join('\n');

      const r = {
        en: `**Schedule Extra Lesson**\n\nTo schedule a lesson, say: *"Schedule lesson for [student name]"* or *"Schedule lesson for STU00123"*\n\n**Priority at-risk students:**\n${studentList}\n\n💡 *Or use the Risk Monitor page to auto-schedule for all at-risk students at once.*`,
        uz: `**Qo'shimcha dars rejalashtirish**\n\nDars belgilash uchun: *"[talaba ismi] uchun dars qo'y"* yozing\n\n**Eng ko'p yordam kerak bo'lgan talabalar:**\n${studentList}\n\n💡 *Risk Monitor sahifasida barcha xavfli talabalar uchun avtomatik dars belgilash mumkin.*`,
        ru: `**Назначить дополнительный урок**\n\nНапишите: *"Назначь урок для [имя студента]"*\n\n**Приоритетные студенты:**\n${studentList}\n\n💡 *На странице Risk Monitor можно автоматически назначить уроки всем студентам в зоне риска.*`
      };
      return { text: r[lang] || r.en, suggestions: riskStudents.slice(0, 3).map(s => `Schedule for ${s.firstName} ${s.lastName}`) };
    }

    case 'attendance': {
      const [total, presentAgg, bySubject] = await Promise.all([
        Attendance.countDocuments(),
        Attendance.aggregate([
          { $group: {
            _id: '$status',
            count: { $sum: 1 }
          }}
        ]),
        Attendance.aggregate([
          { $group: { _id: '$subject', total: { $sum: 1 }, present: { $sum: { $cond: [{ $eq: ['$status', 'present'] }, 1, 0] } } } },
          { $project: { rate: { $multiply: [{ $divide: ['$present', '$total'] }, 100] } } },
          { $sort: { rate: 1 } },
          { $limit: 3 }
        ])
      ]);

      const statusMap = Object.fromEntries(presentAgg.map(a => [a._id, a.count]));
      const presentCount = statusMap.present ?? 0;
      const rate = total > 0 ? Math.round((presentCount / total) * 100) : 0;
      const worstSubjects = bySubject.map(s => `• ${s._id}: ${s.rate.toFixed(1)}%`).join('\n');

      const r = {
        en: `**Attendance Statistics**\n\n📊 **Overall Rate:** ${rate}%\n\n**Breakdown:**\n• ✅ Present: ${(statusMap.present ?? 0).toLocaleString()}\n• ❌ Absent: ${(statusMap.absent ?? 0).toLocaleString()}\n• ⏰ Late: ${(statusMap.late ?? 0).toLocaleString()}\n• 📝 Excused: ${(statusMap.excused ?? 0).toLocaleString()}\n\n**Lowest attendance subjects:**\n${worstSubjects}`,
        uz: `**Davomat statistikasi**\n\n📊 **Umumiy davomat:** ${rate}%\n\n**Batafsil:**\n• ✅ Kelgan: ${(statusMap.present ?? 0).toLocaleString()}\n• ❌ Kelmagan: ${(statusMap.absent ?? 0).toLocaleString()}\n• ⏰ Kech kelgan: ${(statusMap.late ?? 0).toLocaleString()}\n• 📝 Sababli: ${(statusMap.excused ?? 0).toLocaleString()}\n\n**Eng past davomatli fanlar:**\n${worstSubjects}`,
        ru: `**Статистика посещаемости**\n\n📊 **Общий показатель:** ${rate}%\n\n**Детализация:**\n• ✅ Присутствовал: ${(statusMap.present ?? 0).toLocaleString()}\n• ❌ Отсутствовал: ${(statusMap.absent ?? 0).toLocaleString()}\n• ⏰ Опоздал: ${(statusMap.late ?? 0).toLocaleString()}\n• 📝 По уважительной причине: ${(statusMap.excused ?? 0).toLocaleString()}\n\n**Предметы с низкой посещаемостью:**\n${worstSubjects}`
      };
      return { text: r[lang] || r.en, suggestions: ['Risk students', 'Schedule lesson', 'System stats'] };
    }

    case 'grades': {
      const [gradeAgg, bySubject, distribution] = await Promise.all([
        Grade.aggregate([{ $group: { _id: null, avg: { $avg: '$score' }, min: { $min: '$score' }, max: { $max: '$score' }, count: { $sum: 1 } } }]),
        Grade.aggregate([
          { $group: { _id: '$subject', avg: { $avg: '$score' }, count: { $sum: 1 } } },
          { $sort: { avg: -1 } },
          { $limit: 6 }
        ]),
        Grade.aggregate([
          { $bucket: { groupBy: '$score', boundaries: [0,40,55,70,85,101], default: 'other',
            output: { count: { $sum: 1 } } } }
        ])
      ]);

      const g = gradeAgg[0];
      const subjectList = bySubject.map(s => `• **${s._id}**: ${s.avg.toFixed(1)} avg (${s.count.toLocaleString()} grades)`).join('\n');
      const distList = distribution.map(b => `• ${b._id}–${Number(b._id)+15}: ${b.count.toLocaleString()} students`).join('\n');

      const r = {
        en: `**Grade Statistics**\n\n📊 **System Average:** ${g?.avg?.toFixed(1) ?? 'N/A'}/100\n📉 **Min:** ${g?.min ?? 0} | 📈 **Max:** ${g?.max ?? 100}\n🗂 **Total Records:** ${g?.count?.toLocaleString() ?? 0}\n\n**By Subject (avg):**\n${subjectList}`,
        uz: `**Baho statistikasi**\n\n📊 **O'rtacha baho:** ${g?.avg?.toFixed(1) ?? 'N/A'}/100\n📉 **Min:** ${g?.min ?? 0} | 📈 **Max:** ${g?.max ?? 100}\n🗂 **Jami yozuvlar:** ${g?.count?.toLocaleString() ?? 0}\n\n**Fan bo'yicha (o'rtacha):**\n${subjectList}`,
        ru: `**Статистика оценок**\n\n📊 **Средняя оценка:** ${g?.avg?.toFixed(1) ?? 'N/A'}/100\n📉 **Мин:** ${g?.min ?? 0} | 📈 **Макс:** ${g?.max ?? 100}\n🗂 **Всего записей:** ${g?.count?.toLocaleString() ?? 0}\n\n**По предметам (средняя):**\n${subjectList}`
      };
      return { text: r[lang] || r.en, suggestions: ['Attendance stats', 'Risk students', 'Top performers'] };
    }

    case 'top_students': {
      const topStudents = await Student.find({ isActive: true, status: { $in: ['improved', 'stable'] } },
        'firstName lastName studentId group year status assignedTeacher'
      ).sort({ lastUpdated: -1 }).limit(8);

      const list = topStudents.map((s, i) =>
        `${i + 1}. 🌟 **${s.firstName} ${s.lastName}** (${s.studentId}) — ${s.group} · ${s.status}`
      ).join('\n');

      const r = {
        en: `**Top Performing Students**\n\n${list}\n\n💡 *Go to Analytics page for detailed rankings with performance scores.*`,
        uz: `**Eng yaxshi talabalar**\n\n${list}\n\n💡 *Batafsil reytinglar uchun Analytics sahifasiga o'ting.*`,
        ru: `**Лучшие студенты**\n\n${list}\n\n💡 *Подробные рейтинги доступны на странице Analytics.*`
      };
      return { text: r[lang] || r.en, suggestions: ['Risk students', 'System stats', 'Analytics page'] };
    }

    case 'lessons': {
      const upcoming = await Lesson.find({ status: 'scheduled', date: { $gte: new Date() } })
        .populate('student', 'firstName lastName group')
        .sort({ date: 1 }).limit(8);
      const total = await Lesson.countDocuments({ status: 'scheduled', date: { $gte: new Date() } });

      const list = upcoming.map(l => {
        const name = l.student ? `${l.student.firstName} ${l.student.lastName}` : l.studentName;
        return `• **${name}** — ${new Date(l.date).toLocaleDateString()} ${l.startTime} (${l.subject})`;
      }).join('\n');

      const r = {
        en: `**Upcoming Extra Lessons (${total} total)**\n\n${list || 'No lessons scheduled.'}\n\n💡 *Schedule page shows full calendar view. Say "Schedule lesson for [name]" to add one.*`,
        uz: `**Kelgusi qo'shimcha darslar (jami ${total} ta)**\n\n${list || 'Hozircha dars belgilanmagan.'}\n\n💡 *"[talaba ismi] uchun dars qo\'y" deb yozing.*`,
        ru: `**Предстоящие дополнительные уроки (всего ${total})**\n\n${list || 'Нет запланированных уроков.'}\n\n💡 *Напишите "Назначь урок для [имя]" чтобы добавить.*`
      };
      return { text: r[lang] || r.en, suggestions: ['Schedule lesson', 'Risk students', 'System stats'] };
    }

    case 'forecast': {
      const declining = await Student.countDocuments({ isActive: true, status: 'declined' });
      const improving = await Student.countDocuments({ isActive: true, status: 'improved' });
      const risk      = await Student.countDocuments({ isActive: true, status: 'risk' });

      const r = {
        en: `**Performance Forecast**\n\n📉 **Declining trend:** ${declining} students\n📈 **Improving trend:** ${improving} students\n⚠️ **High risk:** ${risk} students\n\n**Forecast Insights:**\n• Students with declining grades AND low attendance are flagged as at-risk\n• OLS linear regression is applied to each student's grade history\n• Students with slope < -0.4 are marked as declining\n• Students with PI < 45 are marked as high risk\n\n💡 *See Forecasting page for individual student predictions.*`,
        uz: `**O'zlashtirish bashorati**\n\n📉 **Pasayish tendensiyasi:** ${declining} talaba\n📈 **Yaxshilanish tendensiyasi:** ${improving} talaba\n⚠️ **Yuqori xavf:** ${risk} talaba\n\n**Bashorat asosi:**\n• Baho va davomat birga tushganda — xavfli deb belgilanadi\n• Har bir talaba uchun chiziqli regressiya hisoblanadi\n• PI < 45 bo'lsa — yuqori xavfli\n\n💡 *Forecasting sahifasida har bir talabaning individual bashoratini ko'ring.*`,
        ru: `**Прогноз успеваемости**\n\n📉 **Снижение:** ${declining} студентов\n📈 **Улучшение:** ${improving} студентов\n⚠️ **Высокий риск:** ${risk} студентов\n\n**Методология прогноза:**\n• Линейная регрессия МНК применяется к истории оценок\n• Наклон < -0.4 → снижение; PI < 45 → высокий риск\n\n💡 *Страница Forecasting показывает индивидуальные прогнозы.*`
      };
      return { text: r[lang] || r.en, suggestions: ['Risk students', 'Schedule lesson', 'System stats'] };
    }

    case 'recommendations': {
      const [riskCount, lowAttStudents] = await Promise.all([
        Student.countDocuments({ isActive: true, status: { $in: ['risk', 'needs_attention', 'declined'] } }),
        Student.find({ isActive: true, status: 'risk' }, 'firstName lastName group assignedTeacher').limit(3)
      ]);

      const examples = lowAttStudents.map(s => `• **${s.firstName} ${s.lastName}** (${s.group}) — schedule 1:1 session`).join('\n');

      const r = {
        en: `**System Recommendations**\n\n📋 **${riskCount} students** need immediate intervention.\n\n**Recommended Actions:**\n1. 📅 Schedule extra lessons for all risk students\n2. 👨‍👩‍👧 Contact parents of students with attendance < 60%\n3. 📊 Weekly check-ins for needs_attention students\n4. 🎯 Peer tutoring for medium-risk students\n5. 📝 Review assessment methods for struggling students\n\n**Immediate priority:**\n${examples}`,
        uz: `**Tizim tavsiyalari**\n\n📋 **${riskCount} talaba** zudlik bilan yordam talab qiladi.\n\n**Tavsiya qilingan harakatlar:**\n1. 📅 Barcha xavfli talabalarga qo'shimcha dars belgilang\n2. 👨‍👩‍👧 60%dan past davomat uchun ota-onalar bilan bog'laning\n3. 📊 "Diqqat kerak" talabalarga haftalik monitoring\n4. 🎯 O'rta xavfli talabalarga tengdoshlardan yordam\n5. 📝 Zaif talabalarga baholash usulini qayta ko'rib chiqing\n\n**Eng zarur talabalar:**\n${examples}`,
        ru: `**Рекомендации системы**\n\n📋 **${riskCount} студентов** требуют немедленного вмешательства.\n\n**Рекомендуемые действия:**\n1. 📅 Назначить дополнительные уроки для студентов в зоне риска\n2. 👨‍👩‍👧 Связаться с родителями при посещаемости < 60%\n3. 📊 Еженедельный мониторинг "needs_attention"\n4. 🎯 Взаимопомощь для студентов со средним риском\n5. 📝 Пересмотр методов оценивания для слабых студентов\n\n**Первоочередные:**\n${examples}`
      };
      return { text: r[lang] || r.en, suggestions: ['Schedule lessons now', 'Risk students list', 'Attendance stats'] };
    }

    case 'groups': {
      const groups = await Student.aggregate([
        { $match: { isActive: true } },
        { $group: { _id: '$group', count: { $sum: 1 }, statuses: { $push: '$status' } } },
        { $sort: { _id: 1 } },
        { $limit: 10 }
      ]);

      const list = groups.map(g => {
        const risk = g.statuses.filter(s => ['risk','needs_attention','declined'].includes(s)).length;
        return `• **${g._id}** — ${g.count} students${risk > 0 ? ` ⚠️ ${risk} at-risk` : ' ✅'}`;
      }).join('\n');

      const r = {
        en: `**Group Overview (first 10 groups)**\n\n${list}\n\n💡 *Filter by group in Students page for detailed view.*`,
        uz: `**Guruhlar (birinchi 10 ta)**\n\n${list}\n\n💡 *Batafsil ko'rish uchun Students sahifasida guruh bo'yicha filtrlang.*`,
        ru: `**Обзор групп (первые 10)**\n\n${list}\n\n💡 *Фильтрация по группе доступна на странице Students.*`
      };
      return { text: r[lang] || r.en, suggestions: ['Risk students', 'System stats', 'Schedule lesson'] };
    }

    case 'teachers': {
      const teachers = await Student.aggregate([
        { $match: { isActive: true, assignedTeacher: { $ne: '', $exists: true } } },
        { $group: { _id: '$assignedTeacher', total: { $sum: 1 },
          risk: { $sum: { $cond: [{ $in: ['$status', ['risk','needs_attention','declined']] }, 1, 0] } }
        } },
        { $sort: { total: -1 } },
        { $limit: 8 }
      ]);

      const list = teachers.map(t => `• **${t._id}** — ${t.total} students${t.risk > 0 ? ` (⚠️ ${t.risk} at-risk)` : ''}`).join('\n');

      const r = {
        en: `**Teacher Workload**\n\n${list}\n\n💡 *Teachers with many at-risk students may need support resources.*`,
        uz: `**O'qituvchi yuklamasi**\n\n${list}\n\n💡 *Ko'p xavfli talabali o'qituvchilarga qo'shimcha yordam kerak bo'lishi mumkin.*`,
        ru: `**Нагрузка преподавателей**\n\n${list}\n\n💡 *Преподавателям с большим количеством рискованных студентов может понадобиться поддержка.*`
      };
      return { text: r[lang] || r.en, suggestions: ['Risk students', 'Schedule lessons', 'System stats'] };
    }

    case 'help': {
      const r = {
        en: `**EduBot — What I can do:**\n\n📊 **Data queries:**\n• "System overview" — KPIs, counts, averages\n• "Show risk students" — at-risk student list\n• "Attendance stats" — attendance breakdown\n• "Grade statistics" — subject averages\n• "Top students" — best performers\n• "Teacher workload" — teacher stats\n• "Group info" — per-group data\n\n📅 **Actions:**\n• "Schedule lesson for [name/ID]" — create extra lesson\n• "Show upcoming lessons" — lesson calendar\n\n🔮 **Analysis:**\n• "Forecast" — performance trends\n• "Recommendations" — action plan\n\n💬 *I understand English, Uzbek, and Russian!*`,
        uz: `**EduBot — Men nima qila olaman:**\n\n📊 **Ma'lumot so'rash:**\n• "Umumiy statistika" — asosiy ko'rsatkichlar\n• "Xavfli talabalar" — xavf ostidagi talabalar\n• "Davomat statistikasi" — davomat ma'lumotlari\n• "Baholar" — fan bo'yicha o'rtacha baholar\n• "Eng yaxshi talabalar" — top o'quvchilar\n\n📅 **Harakatlar:**\n• "[ism] uchun dars qo'y" — qo'shimcha dars belgilash\n• "Darslar ro'yxati" — rejalashtirilgan darslar\n\n🔮 **Tahlil:**\n• "Bashorat" — o'zlashtirish tendensiyasi\n• "Tavsiyalar" — harakat rejasi\n\n💬 *Men ingliz, o'zbek va rus tillarini tushunaman!*`,
        ru: `**EduBot — Что я умею:**\n\n📊 **Запросы данных:**\n• "Обзор системы" — ключевые показатели\n• "Студенты в зоне риска" — список рисковых студентов\n• "Посещаемость" — статистика посещений\n• "Оценки" — средние оценки по предметам\n• "Лучшие студенты" — топ успеваемость\n\n📅 **Действия:**\n• "Назначь урок для [имя]" — создать доп. урок\n• "Список уроков" — расписание\n\n🔮 **Анализ:**\n• "Прогноз" — тенденции успеваемости\n• "Рекомендации" — план действий\n\n💬 *Я понимаю английский, узбекский и русский!*`
      };
      return { text: r[lang] || r.en, suggestions: ['System overview', 'Risk students', 'Schedule lesson', 'Attendance'] };
    }

    default: {
      // General fallback — try to give useful info
      const total = await Student.countDocuments({ isActive: true });
      const riskC = await Student.countDocuments({ isActive: true, status: { $in: ['risk','needs_attention','declined'] } });

      const r = {
        en: `I understand you're asking about the educational system. Here's a quick summary:\n\n📊 **${total.toLocaleString()} active students** | ⚠️ **${riskC} at-risk**\n\nYou can ask me about:\n• **"risk students"** — see who needs help\n• **"schedule lesson for [name]"** — add an extra lesson\n• **"system stats"** — full overview\n• **"help"** — see all my capabilities\n\nWhat would you like to know?`,
        uz: `Tizim haqida so'rayapsiz. Qisqacha:\n\n📊 **${total.toLocaleString()} aktiv talaba** | ⚠️ **${riskC} xavfli**\n\nMendan so'rashingiz mumkin:\n• **"xavfli talabalar"** — yordam keraklar\n• **"[ism] uchun dars qo'y"** — qo'shimcha dars\n• **"umumiy statistika"** — to'liq ko'rsatkichlar\n• **"yordam"** — barcha imkoniyatlar\n\nNima bilmoqchisiz?`,
        ru: `Вы спрашиваете о системе. Вкратце:\n\n📊 **${total.toLocaleString()} активных студентов** | ⚠️ **${riskC} в зоне риска**\n\nМожете спросить меня о:\n• **"студенты в зоне риска"** — кому нужна помощь\n• **"назначь урок для [имя]"** — доп. урок\n• **"обзор системы"** — полная статистика\n• **"помощь"** — все возможности\n\nЧто хотите узнать?`
      };
      return { text: r[lang] || r.en, suggestions: ['Risk students', 'System stats', 'Schedule lesson', 'Help'] };
    }
  }
};

// ─── Main handler ─────────────────────────────────────────────────────────────
const chat = async (req, res, next) => {
  try {
    const { message } = req.body;
    if (!message?.trim()) {
      return res.status(400).json({ success: false, message: 'Message required' });
    }

    const intent = detect(message);
    const lang   = detectLang(message);
    const result = await buildResponse(intent, message, lang);

    res.json({ success: true, data: { text: result.text, suggestions: result.suggestions } });
  } catch (err) {
    next(err);
  }
};

module.exports = { chat };
