export interface BizinfoPolicy {
  id: string;
  bizsjnm: string; // 공고명
  bizsumrycn: string; // 요약내용
  dtlurl: string; // 상세 URL
  rcptbgngdt: string; // 시작일
  rcptenddt: string; // 종료일
  bsnsprcdrinsttnm: string; // 기관명
  created_at: string;
}

export const fetchPolicies = async (): Promise<BizinfoPolicy[]> => {
  try {
    const response = await fetch(`/api/policies`);
    
    if (!response.ok) {
      throw new Error(`API 오류: ${response.status}`);
    }

    const data = await response.json();
    return data.items || [];
  } catch (error) {
    console.error("fetchPolicies Error:", error);
    return [];
  }
};
