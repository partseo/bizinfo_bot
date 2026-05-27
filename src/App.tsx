import { useState, useEffect } from 'react';
import { FileDown, RefreshCw, Calendar, ExternalLink } from 'lucide-react';
import { fetchPolicies, type BizinfoPolicy } from './lib/BizinfoApi';
import './index.css';

function App() {
  const [policies, setPolicies] = useState<BizinfoPolicy[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    const data = await fetchPolicies();
    setPolicies(data);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  return (
    <>
      <div className="bg-shape shape-1"></div>
      <div className="bg-shape shape-2"></div>
      
      <main className="dashboard-container glass-panel" style={{ maxWidth: '1000px', margin: '2rem auto', padding: '2rem', position: 'relative', zIndex: 1 }}>
        <header className="dashboard-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '1rem' }}>
          <div>
            <h1 style={{ fontSize: '2rem', color: 'white', marginBottom: '0.5rem' }}>기업마당 공고 자동 수집 현황</h1>
            <p style={{ color: 'rgba(255,255,255,0.7)' }}>매일 오전 9시에 자동으로 수집된 정책자금 및 지원 공고입니다.</p>
          </div>
          <button 
            onClick={loadData}
            disabled={loading}
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem', background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '8px', color: 'white', cursor: 'pointer' }}
          >
            <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
            새로고침
          </button>
        </header>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'rgba(255,255,255,0.5)' }}>데이터를 불러오는 중입니다...</div>
        ) : policies.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'rgba(255,255,255,0.5)' }}>등록된 수집 공고가 없습니다.</div>
        ) : (
          <div className="policies-grid" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {policies.map((policy) => (
              <div key={policy.id || policy.dtlurl} className="policy-card glass-panel" style={{ padding: '1.5rem', borderRadius: '12px', background: 'rgba(255,255,255,0.03)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div style={{ flex: 1 }}>
                    <span style={{ fontSize: '0.8rem', padding: '0.2rem 0.5rem', background: 'rgba(59, 130, 246, 0.2)', color: '#60a5fa', borderRadius: '4px', marginBottom: '0.5rem', display: 'inline-block' }}>
                      {policy.bsnsprcdrinsttnm}
                    </span>
                    <h3 style={{ fontSize: '1.25rem', color: 'white', marginBottom: '0.5rem', fontWeight: 600 }}>{policy.bizsjnm}</h3>
                    <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.9rem', marginBottom: '1rem', lineHeight: 1.5 }}>
                      {policy.bizsumrycn}
                    </p>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'rgba(255,255,255,0.5)', fontSize: '0.8rem' }}>
                      <Calendar size={14} />
                      <span>접수기간: {policy.rcptbgngdt} ~ {policy.rcptenddt}</span>
                    </div>
                  </div>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginLeft: '2rem', minWidth: '160px' }}>
                    <a 
                      href={policy.dtlurl} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', padding: '0.75rem', background: '#3b82f6', color: 'white', borderRadius: '8px', textDecoration: 'none', fontSize: '0.9rem', fontWeight: 500, transition: 'all 0.2s' }}
                    >
                      <FileDown size={16} />
                      첨부파일 확인
                    </a>
                    <a 
                      href={policy.dtlurl} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', padding: '0.75rem', background: 'transparent', border: '1px solid rgba(255,255,255,0.2)', color: 'white', borderRadius: '8px', textDecoration: 'none', fontSize: '0.9rem', transition: 'all 0.2s' }}
                    >
                      <ExternalLink size={16} />
                      공고 원문 보기
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </>
  );
}

export default App;
