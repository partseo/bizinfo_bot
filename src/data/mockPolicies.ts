export interface Policy {
  id: string;
  title: string;
  description: string;
  category: string;
}

export const mockPolicies: Policy[] = [
  {
    id: "p1",
    title: "중소기업 혁신성장 지원자금",
    description: "기술 사업성을 갖춘 혁신형 중소기업을 대상으로 시설 및 운전자금을 지원하는 정책자금입니다. 최대 50억원, 금리 2.5% 내외.",
    category: "정책자금"
  },
  {
    id: "p2",
    title: "소상공인 대환대출",
    description: "고금리 대출을 이용 중인 소상공인을 위한 저금리 대환 정책자금. 업체당 최대 5천만원 지원 가능.",
    category: "소상공인"
  },
  {
    id: "p3",
    title: "지식산업센터 입주기업 특별지원",
    description: "지식산업센터(아파트형 공장)에 입주하는 중소기업을 위한 취득세 35%, 재산세 37.5% 감면 혜택 및 시설자금 대출 지원.",
    category: "부동산"
  }
];

export const findMatchingPolicy = (query: string): string => {
  const match = mockPolicies.find(p => query.includes(p.category) || p.title.includes(query));
  
  if (match) {
    return `요청하신 정보와 관련된 정책을 찾았습니다.\n\n[${match.title}]\n${match.description}`;
  }
  
  return "말씀하신 내용에 해당하는 기업마당 데이터를 찾고 있습니다. 정확한 조건(예: 정책자금, 소상공인, 부동산)을 말씀해주시면 더 자세히 안내해 드리겠습니다.";
};
