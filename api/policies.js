import { createClient } from '@supabase/supabase-js';

export default async function handler(req, res) {
  // CORS 헤더 설정
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
  );

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  const supabaseUrl = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    // DB 설정이 안 된 경우 테스트용 모의 데이터 반환
    return res.status(200).json({
      items: [
        {
          id: 'test-1',
          bizsjnm: "[모의데이터] 2026년 중소기업 혁신성장 지원자금 접수 공고",
          bizsumrycn: "기술성과 미래 성장가치가 우수한 중소기업을 대상으로 시설 및 운전자금을 지원합니다.",
          dtlurl: "https://www.bizinfo.go.kr/web/lay1/bbs/S1T122C128/AS/74/view.do",
          rcptbgngdt: "2026-05-01",
          rcptenddt: "2026-05-31",
          bsnsprcdrinsttnm: "중소벤처기업진흥공단",
          created_at: new Date().toISOString()
        }
      ]
    });
  }

  const supabase = createClient(supabaseUrl, supabaseKey);

  try {
    const { data, error } = await supabase
      .from('policies')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50);

    if (error) throw error;

    return res.status(200).json({ items: data });
  } catch (error) {
    console.error("DB 조회 오류:", error);
    return res.status(500).json({ error: "데이터베이스 조회 중 오류가 발생했습니다." });
  }
}
