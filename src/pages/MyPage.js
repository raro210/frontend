import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import axios from 'axios';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom'; // 👈 페이지 이동을 위해 추가

// --- 스타일 정의 ---
const Container = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 40px 20px;
  max-width: 600px;
  margin: 0 auto;
`;

const ProfileCard = styled.div`
  background: white;
  padding: 40px;
  border-radius: 20px;
  box-shadow: 0 10px 25px rgba(0,0,0,0.1);
  width: 100%;
  text-align: center;
  position: relative;
`;

const ProfileImage = styled.img`
  width: 120px;
  height: 120px;
  border-radius: 50%;
  object-fit: cover;
  margin-bottom: 20px;
  border: 4px solid #00ADB5;
`;

const Name = styled.h2`
  margin: 10px 0;
  color: #333;
`;

const InfoText = styled.p`
  color: #666;
  font-size: 1.1rem;
  margin: 8px 0;
`;

const BioBox = styled.div`
  background-color: #f9f9f9;
  padding: 20px;
  border-radius: 12px;
  margin: 25px 0;
  color: #555;
  line-height: 1.6;
  text-align: left;
  border-left: 5px solid #00ADB5;
`;

const TagContainer = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
  margin-top: 20px;
`;

const Tag = styled.span`
  background: #e0f7fa;
  color: #006064;
  padding: 8px 15px;
  border-radius: 20px;
  font-size: 0.9rem;
  font-weight: 600;
  box-shadow: 0 2px 5px rgba(0,0,0,0.05);
`;

// 수정 버튼 스타일 추가
const EditButton = styled.button`
  margin-top: 35px;
  background-color: #00ADB5; /* 메인 컬러 */
  color: white;
  border: none;
  padding: 12px 25px;
  border-radius: 8px;
  cursor: pointer;
  font-size: 1rem;
  margin-right: 10px; /* 로그아웃 버튼이랑 간격 띄우기 */
  transition: background-color 0.2s;
  
  &:hover { background-color: #008891; }
`;

const LogoutButton = styled.button`
  margin-top: 35px;
  background-color: #ff6b6b;
  color: white;
  border: none;
  padding: 12px 25px;
  border-radius: 8px;
  cursor: pointer;
  font-size: 1rem;
  transition: background-color 0.2s;
  
  &:hover { background-color: #e5533d; }
`;

// --- 메인 컴포넌트 ---
const MyPage = () => {
  const { token, logout } = useAuth();
  const navigate = useNavigate(); // 👈 이동 도구
  const [user, setUser] = useState(null);

  // 1. 내 정보 가져오기
  useEffect(() => {
    const fetchMyInfo = async () => {
      try {
        const res = await axios.get('http://localhost:3000/api/users/me', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setUser(res.data);
      } catch (e) {
        console.error("내 정보 로드 실패:", e);
      }
    };
    if (token) fetchMyInfo();
  }, [token]);

  if (!user) return <div style={{textAlign:'center', marginTop:'50px'}}>로딩 중...</div>;

  // 2. 태그 데이터 안전하게 변환
  const getTags = () => {
    if (!user.tags) return [];
    if (Array.isArray(user.tags)) return user.tags;
    if (typeof user.tags === 'string') {
        try { 
            return user.tags.startsWith('[') ? JSON.parse(user.tags) : user.tags.split(','); 
        } 
        catch { return []; }
    }
    return [];
  };

  // 3. 나이 계산
  const calculateAge = (birthDate) => {
      if (!birthDate) return '정보 없음';
      const year = new Date(birthDate).getFullYear();
      const currentYear = new Date().getFullYear();
      return `${currentYear - year + 1}세`; 
  };

  return (
    <Container>
      <h1 style={{ color: '#00ADB5', marginBottom: '30px' }}>마이페이지</h1>
      <ProfileCard>
        <ProfileImage 
          src={user.profile_image_url || "https://placehold.co/150x150?text=ME"} 
          alt="내 프로필" 
        />
        <Name>{user.nickname}님</Name>
        <InfoText style={{ fontSize: '0.9rem', color: '#888' }}>{user.email}</InfoText>
        
        <div style={{ margin: '20px 0', borderTop: '1px solid #eee', borderBottom: '1px solid #eee', padding: '15px 0' }}>
            <InfoText>🎂 {calculateAge(user.birth_date)}</InfoText>
            <InfoText>🎓 {user.major_name ? `${user.college_name || ''} ${user.major_name}` : '학과 정보 없음'}</InfoText>
            <InfoText>🧩 {user.mbti ? user.mbti.toUpperCase() : 'MBTI 없음'}</InfoText>
        </div>

        <BioBox>
          <strong style={{ display: 'block', marginBottom: '8px', fontSize: '1.1rem' }}>자기소개</strong>
          {user.bio || "아직 자기소개를 작성하지 않았습니다."}
        </BioBox>

        <h3 style={{ color: '#444' }}>나의 태그 (AI + 수동)</h3>
        <TagContainer>
          {getTags().map((tag, i) => (
            <Tag key={i}>#{tag.trim()}</Tag>
          ))}
        </TagContainer>

        <div style={{ display: 'flex', justifyContent: 'center' }}>
            {/* 👇 프로필 수정 버튼 (누르면 수정 페이지로 이동) */}
            <EditButton onClick={() => navigate('/profile/edit/me')}>
                프로필 수정
            </EditButton>
            
            <LogoutButton onClick={logout}>로그아웃</LogoutButton>
        </div>
      </ProfileCard>
    </Container>
  );
};

export default MyPage;