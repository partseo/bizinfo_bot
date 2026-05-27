import { createClient } from '@supabase/supabase-js';

export default async function handler(req, res) {
  // Vercel Cron 인증 (선택 사항)
  if (
    process.env.CRON_SECRET &&
    req.headers.authorization !== `Bearer ${process.env.CRON_SECRET}`
  ) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const supabaseUrl = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
  // 서비스 워커 키(서버 사이드 전용)가 권장되지만, 없으면 익명 키라도 사용
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY;
  const API_KEY = process.env.BIZINFO_API_KEY;

  if (!supabaseUrl || !supabaseKey) {
    return res.status(500).json({ error: "Supabase 설정이 누락되었습니다." });
  }

  const supabase = createClient(supabaseUrl, supabaseKey);

  try {
    let items = [];

    if (API_KEY) {
      const apiUrl = `http://apis.data.go.kr/B552735/bizInfoService/getBizInfoList?serviceKey=${API_KEY}&pageNo=1&numOfRows=20&dataType=JSON`;
      const response = await fetch(apiUrl);
      const data = await response.json();
      items = data?.response?.body?.items || [];
    } else {
      // API 키가 없을 경우 모의 데이터 생성
      items = [
        {
          bizSjNm: "[중진공] 2026년 중소기업 혁신성장 지원자금 추가 접수 공고",
          bizSumryCn: "기술성과 미래 성장가치가 우수한 중소기업을 대상으로 시설 및 운전자금을 지원합니다. 최대 50억원 융자 지원.",
          dtlUrl: `https://www.bizinfo.go.kr/web/lay1/bbs/S1T122C128/AS/74/view.do?timestamp=${Date.now()}`,
          rcptBgngDt: "2026-05-27",
          rcptEndDt: "2026-06-30",
          bsnsPrcdrInsttNm: "중소벤처기업진흥공단"
        }
      ];
    }

    if (items.length === 0) {
      return res.status(200).json({ message: "새로운 공고가 없습니다." });
    }

    const { data: insertedData, error } = await supabase
      .from('policies')
      .upsert(
        items.map(item => ({
          bizsjnm: item.bizSjNm,
          bizsumrycn: item.bizSumryCn,
          dtlurl: item.dtlUrl,
          rcptbgngdt: item.rcptBgngDt,
          rcptenddt: item.rcptEndDt,
          bsnsprcdrinsttnm: item.bsnsPrcdrInsttNm
        })),
        { onConflict: 'dtlurl', ignoreDuplicates: true }
      );

    if (error) throw error;

    return res.status(200).json({ message: "공고 수집 및 저장 완료", count: items.length });
  } catch (error) {
    console.error("Cron Fetch 오류:", error);
    return res.status(500).json({ error: "공고 수집 중 오류가 발생했습니다.", details: error.message });
  }
}
