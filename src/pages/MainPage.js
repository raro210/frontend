import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { useNavigate } from 'react-router-dom';
import ProfileCard from '../components/ProfileCard';
import axios from 'axios';
import { useAuth } from '../hooks/useAuth';

// =====================================
// ✅ Styled Components 정의
// =====================================

const HeroSection = styled.div`
  background: linear-gradient(135deg, #00adb5 0%, #008891 100%);
  height: 60vh;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  color: #ffffff;
  text-align: center;

  @media (max-width: 768px) {
    height: 50vh;
    padding: 0 15px;
  }
`;

const Title = styled.h1`
  font-size: 3em;
  font-weight: 800;
  color: #ffd95a;
  margin-bottom: 12px;

  @media (max-width: 768px) {
    font-size: 2em;
    margin-bottom: 8px;
  }
`;

const Subtitle = styled.p`
  font-size: 1.1em;
  color: #f5f7fa;
  margin-bottom: 30px;

  @media (max-width: 768px) {
    font-size: 0.95em;
    margin-bottom: 20px;
  }
`;

const StartButton = styled.button`
  background-color: #00adb5;
  color: white;
  padding: 12px 30px;
  border: none;
  border-radius: 50px;
  font-size: 1.1em;
  cursor: pointer;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.3);
  transition: all 0.3s ease;

  &:hover {
    background-color: #008891;
    transform: translateY(-2px);
  }

  @media (max-width: 768px) {
    padding: 10px 25px;
    font-size: 1em;
  }
`;

const RandomProfilesSection = styled.section`
  width: 100%;
  padding: 60px 20px;
  background-color: #f8f8f8;
  text-align: center;

  @media (max-width: 768px) {
    padding: 30px 10px;
  }
`;

const SectionTitle = styled.h2`
  font-size: 2em;
  color: #333;
  margin-bottom: 40px;
  &:after {
    content: '';
    display: block;
    width: 60px;
    height: 3px;
    background-color: #d64560;
    margin: 10px auto 0 auto;
    border-radius: 2px;
  }

  @media (max-width: 768px) {
    font-size: 1.5em;
    margin-bottom: 30px;
  }
`;

const CardContainer = styled.div`
  display: flex;
  justify-content: center;
  gap: 30px;

  @media (max-width: 768px) {
    flex-direction: column;
    align-items: center;
    gap: 15px;
  }
`;

// 💡 지도와 게시물 결합 섹션 스타일
const CombinedSection = styled.section`
  width: 100%;
  padding: 60px 20px;
  background-color: #ffffff;
  text-align: center;

  @media (max-width: 768px) {
    padding: 30px 10px;
  }
`;

const CombinedContent = styled.div`
  display: flex;
  justify-content: center;
  gap: 40px;
  max-width: 1200px;
  margin: 0 auto;
  text-align: left;

  @media (max-width: 1024px) {
    flex-direction: column;
    align-items: center;
    gap: 20px;
  }
`;

// 💡 왼쪽 (TOP 3 매칭) 섹션 스타일
const MapContainer = styled.div`
  flex: 1;
  min-width: 300px;
  max-width: 550px;
  background-color: #ffffff;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  text-align: center;

  @media (max-width: 1024px) {
    width: 95%;
    max-width: none;
    padding: 15px;
  }
`;

// 💡 오른쪽 (게시물) 섹션 스타일
const PostsContainer = styled.div`
  flex: 1;
  min-width: 300px;
  max-width: 550px;
  padding: 0;
  text-align: left;

  @media (max-width: 1024px) {
    width: 95%;
    max-width: none;
  }
`;

const PostList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 15px;
  margin-top: 20px;
`;

const PostCard = styled.div`
  background: white;
  border: 1px solid #ddd;
  border-radius: 8px;
  padding: 15px;
  width: 100%;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  transition: transform 0.2s;
  cursor: pointer;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
  }
`;

const PostTitle = styled.h4`
  color: #007bff;
  margin-bottom: 8px;
  font-size: 1.1em;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
`;

// 💡 최신 게시물 더미 데이터
const mockPosts = [
  { id: 1, title: '주말 기타 레슨 모집: 왕초보 환영', talent: '음악/기타', views: 45 },
  { id: 2, title: '포토샵 기초 원데이 클래스 (3시간 완성)', talent: '디자인/편집', views: 88 },
  { id: 3, title: '영어 회화 파트너 구해요 (원어민 수준)', talent: '외국어/영어', views: 62 },
];

// 💡 태그 정리 헬퍼 함수
const parseTags = (tagData) => {
  if (!tagData) return [];
  let arr = [];
  if (Array.isArray(tagData)) arr = tagData;
  else if (typeof tagData === 'string') {
    try {
      arr = tagData.startsWith('[') ? JSON.parse(tagData) : tagData.split(',');
    } catch {
      arr = [];
    }
  }
  return arr.map(t => t.trim());
};

// =====================================
// ✅ MainPage 컴포넌트 로직
// =====================================

const MainPage = () => {
  const navigate = useNavigate();
  const { token } = useAuth();
  const [topMatches, setTopMatches] = useState([]);
  const [randomProfiles, setRandomProfiles] = useState([]); 
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // 1. 랜덤 프로필 가져오기
  useEffect(() => {
    const fetchRandomProfiles = async () => {
      try {
        setLoading(true);
        setError(null);

        // API가 아직 없다면 더미 데이터 사용하거나 빈 배열 처리
        // const response = await axios.get('/api/profiles/random');
        // setRandomProfiles(response.data);
        
        // (일단 에러 방지를 위해 빈 배열로 둠)
        setRandomProfiles([]); 
      } catch (err) {
        console.error('API 요청 오류:', err);
        // setError('프로필 데이터를 불러오는 데 실패했습니다.');
      } finally {
        setLoading(false);
      }
    };

    fetchRandomProfiles();
  }, []);

  // 2. TOP 3 매칭 계산
  useEffect(() => {
    const fetchTopMatches = async () => {
      if (!token) {
        setTopMatches([]);
        return;
      }

      try {
        const headers = { Authorization: `Bearer ${token}` };

        // (1) 내 정보
        const meRes = await axios.get('http://localhost:3000/api/users/me', { headers });
        const myTags = parseTags(meRes.data.tags);

        // (2) 후보 목록
        const candRes = await axios.get('http://localhost:3000/api/matches/candidates', { headers });
        const candidates = Array.isArray(candRes.data) ? candRes.data : [];

        // (3) 점수 계산
        const scored = candidates.map(c => {
          const cTags = parseTags(c.tags);
          const intersection = cTags.filter(t => myTags.includes(t)).length;
          const union = new Set([...myTags, ...cTags]).size || 1;
          const rate = Math.round((intersection / union) * 100);

          return { ...c, matchRate: rate };
        })
        .filter(c => c.matchRate > 0) // 0%는 제외
        .sort((a, b) => b.matchRate - a.matchRate) // 높은 점수 순
        .slice(0, 3); // 상위 3명

        setTopMatches(scored);

      } catch (e) {
        console.error('매칭 후보 로드 실패:', e);
        setTopMatches([]);
      }
    };

    fetchTopMatches();
  }, [token]);

  const profilesToShow = Array.isArray(randomProfiles) ? randomProfiles : [];

  return (
    <>
      <HeroSection>
        <Title>만남도 재능</Title>
        <Subtitle>세상의 숨겨진 재능을 연결하고, 당신의 가치를 공유하세요.</Subtitle>
        <StartButton onClick={() => navigate('/matching')}>재능 탐색 시작 →</StartButton>
      </HeroSection>

      {/* 1. 주목할 만한 재능 (지금은 빈 상태) */}
      <RandomProfilesSection>
        <SectionTitle>주목할 만한 재능</SectionTitle>
        <CardContainer>
          {loading && <p>프로필을 불러오는 중입니다...</p>}
          {!loading && profilesToShow.length > 0 ? (
            profilesToShow.map((profile, index) => (
               <ProfileCard
                 key={index}
                 nickname={profile.nickname}
                 talent={profile.mainTalent || '재능 정보 없음'}
                 description={profile.bio || '소개 글이 없습니다.'}
                 imageUrl={profile.profilePictureUrl || 'https://via.placeholder.com/100'}
               />
            ))
          ) : (
            !loading && <p>현재 주목할 만한 재능 프로필이 없습니다.</p>
          )}
        </CardContainer>
      </RandomProfilesSection>

      {/* 2. 매칭률 TOP 3 & 게시물 */}
      <CombinedSection>
        <SectionTitle>매칭률 높은 TOP 3 & 최신 소식</SectionTitle>
        <CombinedContent>
          
          {/* 2-A. 왼쪽: 매칭률 TOP 3 */}
          <MapContainer>
            <h3 style={{ color: '#333', marginBottom: '15px' }}>나와 매칭률이 높은 사람 TOP 3</h3>
            
            {/* 로그인 안 했거나 데이터 없을 때 */}
            {!token ? (
               <p style={{ padding: '50px', color: '#888' }}>로그인하면 매칭 결과를 볼 수 있어요!</p>
            ) : topMatches.length === 0 ? (
               <p style={{ padding: '50px', color: '#888' }}>아직 나와 딱 맞는 사람이 없네요 ㅠㅠ</p>
            ) : (
               <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                 {topMatches.map((m) => (
                   <div key={m.id} style={{
                     display: 'flex', alignItems: 'center', gap: '15px',
                     border: '1px solid #eee', borderRadius: '12px', padding: '15px',
                     boxShadow: '0 2px 5px rgba(0,0,0,0.03)', background: 'white'
                   }}>
                     <img 
                        src={m.profile_image_url || 'https://via.placeholder.com/64'} 
                        alt={m.nickname} 
                        width={60} height={60} 
                        style={{ borderRadius: '50%', objectFit: 'cover' }} 
                     />
                     <div style={{ flex: 1, textAlign: 'left' }}>
                       <div style={{ fontWeight: 'bold', fontSize: '1.1em', color: '#333' }}>{m.nickname}</div>
                       <div style={{ fontSize: '0.9em', color: '#666' }}>{m.bio ? m.bio.substring(0, 20) + '...' : '자기소개 없음'}</div>
                     </div>
                     <div style={{ 
                        background: '#e0f7fa', color: '#006064', 
                        padding: '5px 10px', borderRadius: '20px', 
                        fontWeight: 'bold', fontSize: '0.9em' 
                     }}>
                        {m.matchRate}%
                     </div>
                   </div>
                 ))}
               </div>
            )}
          </MapContainer>

          {/* 2-B. 오른쪽: 최신 게시물 목록 */}
          <PostsContainer>
            <h3 style={{ color: '#333', marginBottom: '15px', textAlign: 'center' }}>
              최신 등록된 재능 게시물
            </h3>
            <PostList>
              {mockPosts.map((post) => (
                <PostCard key={post.id} onClick={() => navigate(`/manage`)}>
                  <PostTitle>{post.title}</PostTitle>
                  <p style={{ fontSize: '0.9em', color: '#00adb5', marginBottom: '5px' }}>
                    {post.talent}
                  </p>
                  <p style={{ fontSize: '0.8em', color: '#888' }}>조회수: {post.views}</p>
                </PostCard>
              ))}
            </PostList>
          </PostsContainer>

        </CombinedContent>
      </CombinedSection>
    </>
  );
};

export default MainPage;