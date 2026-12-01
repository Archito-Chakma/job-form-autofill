// section = ফর্মের অংশ | tag = INPUT/SELECT (একই লেবেলের দুটি ঘর আলাদা করতে) | derive = অন্য ফিল্ড থেকে Yes/No বের করা
const RESULT4_5 = ["GPA(out of 4)", "GPA(out of 5)"];
const CGPA4_5   = ["CGPA(out of 4)", "CGPA(out of 5)"];

const SCHEMA = [
  // ---------- Basic ----------
  { key:"name_bn",   section:"basic", label:"আবেদনকারীর নাম (বাংলা)", patterns:[/আবেদনকারী/] },
  { key:"name_en",   section:"basic", label:"Applicant's Name", patterns:[/applicant.?s?\s*name/i] },
  { key:"father_bn", section:"basic", label:"পিতার নাম (বাংলা)", patterns:[/পিতার/] },
  { key:"father_en", section:"basic", label:"Father's Name", patterns:[/father/i] },
  { key:"mother_bn", section:"basic", label:"মাতার নাম (বাংলা)", patterns:[/মাতার/] },
  { key:"mother_en", section:"basic", label:"Mother's Name", patterns:[/mother/i] },
  { key:"dob",       section:"basic", label:"Date of Birth", type:"date", patterns:[/date\s*of\s*birth|জন্ম\s*তারিখ|\bdob\b/i] },
  { key:"nationality", section:"basic", label:"Nationality", patterns:[/nationality|জাতীয়তা/i] },
  { key:"religion",  section:"basic", label:"Religion", patterns:[/religion|ধর্ম/i] },
  { key:"gender",    section:"basic", label:"Gender", patterns:[/gender|লিঙ্গ/i] },

  // Yes/No ড্রপডাউন (নম্বর থাকলে Yes, না থাকলে No) + নম্বরের ঘর
  { key:"nid_has",   section:"basic", tag:"SELECT", derive:"nid",      patterns:[/national\s*id|\bnid\b|জাতীয় পরিচয়/i] },
  { key:"nid",       section:"basic", tag:"INPUT",  label:"National ID Number", patterns:[/national\s*id|\bnid\b|জাতীয় পরিচয়/i] },
  { key:"birthreg_has", section:"basic", tag:"SELECT", derive:"birthreg", patterns:[/birth\s*reg|জন্ম\s*নিবন্ধন/i] },
  { key:"birthreg",  section:"basic", tag:"INPUT",  label:"Birth Registration Number", patterns:[/birth\s*reg|জন্ম\s*নিবন্ধন/i] },
  { key:"passport_has", section:"basic", tag:"SELECT", derive:"passport", patterns:[/passport|পাসপোর্ট/i] },
  { key:"passport",  section:"basic", tag:"INPUT",  label:"Passport Number", patterns:[/passport|পাসপোর্ট/i] },

  { key:"marital",   section:"basic", label:"Marital Status", patterns:[/marital|বৈবাহিক/i] },
  { key:"mobile2",   section:"basic", label:"Confirm Mobile Number", patterns:[/confirm\s*mobile/i] },
  { key:"mobile",    section:"basic", label:"Mobile Number", patterns:[/mobile\s*number|মোবাইল/i] },
  { key:"email",     section:"basic", label:"Email", patterns:[/e-?mail|ইমেইল/i] },
  { key:"quota",     section:"basic", label:"Quota", patterns:[/quota|কোটা/i] },
  { key:"ethnicity", section:"basic", label:"Ethnicity Name", patterns:[/ethnicity/i] },

  // ---------- Present / Permanent ----------
  ...["present","permanent"].flatMap(s => [
    { key:"care",    section:s, label:"Care Of", patterns:[/care\s*of/i] },
    { key:"village", section:s, label:"Village/Road/House/Flat", patterns:[/village|road|house|flat/i] },
    { key:"district",section:s, label:"District", patterns:[/district|জেলা/i] },
    { key:"upazila", section:s, label:"Upazila/P.S.", patterns:[/upazila|thana|উপজেলা|p\.s\./i] },
    { key:"postoffice", section:s, label:"Post Office", patterns:[/post\s*office|ডাকঘর/i] },
    { key:"postcode",section:s, label:"Post Code", patterns:[/post\s*code|পোস্ট\s*কোড/i] },
  ]),

  // ---------- SSC & HSC ----------
  ...["ssc","hsc"].flatMap(s => [
    { key:"exam",  section:s, label:"Examination", patterns:[/examination|পরীক্ষা/i] },
    { key:"roll",  section:s, label:"Roll No", patterns:[/roll/i] },
    { key:"group", section:s, label:"Group/Subject", patterns:[/group|subject/i] },
    { key:"board", section:s, label:"Board", patterns:[/board|বোর্ড/i] },
    { key:"result_type", section:s, tag:"SELECT", label:"Result type", options:RESULT4_5, patterns:[/result|ফলাফল/i] },
    { key:"result",      section:s, tag:"INPUT",  label:"Result (যেমন 5.00)", patterns:[/result|ফলাফল/i] },
    { key:"year",  section:s, label:"Passing Year", patterns:[/passing\s*year|পাসের\s*সন/i] },
  ]),

  // ---------- Graduation ----------
  { key:"exam",  section:"grad", label:"Examination", patterns:[/examination/i] },
  { key:"university_type", section:"grad", tag:"SELECT", label:"University/Inst. (১ম ড্রপডাউন)", patterns:[/university|inst/i] },
  { key:"university",      section:"grad", tag:"SELECT", label:"University/Inst. (২য় ড্রপডাউন)", patterns:[/university|inst/i] },
  { key:"group", section:"grad", label:"Subject/Degree", patterns:[/subject|degree/i] },
  { key:"result_type", section:"grad", tag:"SELECT", label:"Result type", options:CGPA4_5, patterns:[/result|ফলাফল/i] },
  { key:"result",      section:"grad", tag:"INPUT",  label:"Result (যেমন 4.00)", patterns:[/result|ফলাফল/i] },
  { key:"year",  section:"grad", label:"Passing Year", patterns:[/passing\s*year/i] },
  { key:"duration", section:"grad", label:"Course Duration", options:["4 Years","5 Years"], patterns:[/duration|মেয়াদ/i] },
];

const SECTIONS = {
  basic:"Basic Information", present:"Present Address", permanent:"Permanent Address",
  ssc:"SSC / Equivalent", hsc:"HSC / Equivalent", grad:"Graduation / Equivalent"
};
const SECTION_HEADINGS = [
  ["basic",/^\s*basic\s*information/i], ["present",/^\s*present\s*address/i], ["permanent",/^\s*permanent\s*address/i],
  ["ssc",/^\s*ssc/i], ["hsc",/^\s*hsc/i], ["grad",/^\s*graduation/i], ["other",/^\s*(masters|medium)/i]
];
