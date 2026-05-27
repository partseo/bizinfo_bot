-- 기업마당 공고를 저장할 policies 테이블 생성
CREATE TABLE public.policies (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    bizsjnm text NOT NULL,
    bizsumrycn text,
    dtlurl text NOT NULL,
    rcptbgngdt text,
    rcptenddt text,
    bsnsprcdrinsttnm text,
    created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
    CONSTRAINT unique_policy_url UNIQUE(dtlurl) -- 중복 데이터 방지
);

-- RLS (Row Level Security) 설정: 읽기는 누구나 가능하게
ALTER TABLE public.policies ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read access for policies" 
ON public.policies 
FOR SELECT 
USING (true);

-- API (서버사이드)에서 데이터 삽입 시에는 Service Role Key를 사용하므로 RLS를 우회합니다.
