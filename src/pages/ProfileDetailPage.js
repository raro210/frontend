import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { useParams, useNavigate } from 'react-router-dom'; // 💡 useNavigate 추가
import axios from 'axios';
import { useAuth } from '../hooks/useAuth'; // 💡 내 정보 확인용 (본인 프로필엔 채팅 버튼 숨기기)

const ProfileContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 50px 20px;
  min-height: 80vh;
  background-color: #f8f8f8;
`;

const Card = styled.div`
  background: white;
  padding: 40px;
  border-radius: 15px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
  max-width: 700px;
  width: 100%;
  text-align: center;
`;

const ProfileImage = styled.img`
  width: 150px;
  height: 150px;
  border-radius: 50%;
  object-fit: cover;
  border: 5px solid #D64560; /* 강조 색상 */
  margin-bottom: 25px;
`;

const TalentList = styled.div`
  margin-top: 20px;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px;
`;

const TalentBadge = styled.span`
  background-color: #00ADB5;
  color: white;
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 0.9em;
  font-weight: bold;
`;

const BioSection = styled.div`
  margin-top: 30px;
  padding: 20px;
  border-top: 1px solid #eee;
  text-align: left;
`;

// 💡 버튼 그룹 및 버튼 스타일 추가
const ButtonGroup = styled.div`
  margin-top: 30px;
  display: flex;
  justify-content: center;
  gap: 15px;
`;

const ChatButton = styled.button`
  padding: 12px 30px;
  background-color: #D64560; /* 메인 컬러 */
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: bold;
  cursor: pointer;
  transition: background 0.3s;

  &:hover {
    background-color: #b83b52;
  }
`;

const mockProfileData = {
    42: { 
        nickname: '프론트 개발자',
        talents: ['React', 'Styled Components', 'JavaScript', 'UI/UX'],
        bio: 'React와 Next.js 기반의 웹 애플리케이션 개발 경력 3년차입니다. 사용자 경험을 최우선으로 생각하며, 깔끔하고 효율적인 코드 작성을 지향합니다. 취미는 커피 브루잉입니다.',
        imageUrl: 'https://via.placeholder.com/150/D64560/FFFFFF?text=F',
        location: '서울 강남',
        rating: 4.8,
    }
};

const ProfileDetailPage = () => {
  const { userId } = useParams(); 
  const navigate = useNavigate(); // 💡 페이지 이동 훅
  const { user } = useAuth(); // 💡 현재 로그인한 유저 정보 가져오기
  
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        setError(null); 
        
        // 더미 데이터 사용
        const data = mockProfileData[userId];
        if (data) {
             setProfile(data);
        } else {
             setError("해당 프로필을 찾을 수 없습니다.");
        }

      } catch (err) {
        console.error("프로필 API 요청 오류:", err);
        setError("프로필 데이터를 불러오는 데 실패했습니다.");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [userId]); 

  // 💡 채팅방 이동 함수
  const handleStartChat = () => {
    if (!user) {
        alert("로그인이 필요합니다.");
        navigate('/auth'); // 로그인 안 했으면 로그인 페이지로
        return;
    }
    // 채팅방으로 이동 (예: /chat/42)
    navigate(`/chat/${userId}`);
  };
  
  if (loading) {
    return <ProfileContainer><p>프로필을 불러오는 중입니다...</p></ProfileContainer>;
  }

  if (error || !profile) {
    return <ProfileContainer><p style={{color: 'red'}}>{error || '프로필 정보를 표시할 수 없습니다.'}</p></ProfileContainer>;
  }

  // 💡 내 프로필인지 확인 (내 프로필이면 채팅 버튼 숨김)
  // user.id는 숫자일 수도 문자일 수도 있어서 String으로 변환해 비교하는 게 안전함
  const isMyProfile = user && String(user.id) === String(userId);

  return (
    <ProfileContainer>
      <Card>
        <ProfileImage src={profile.imageUrl} alt={profile.nickname} />
        <h1>{profile.nickname}</h1>
        <p style={{color: '#555', marginBottom: '10px'}}>{profile.location} | 평점: {profile.rating} ⭐</p>
        
        <TalentList>
          {profile.talents.map((t, index) => (
            <TalentBadge key={index}>{t}</TalentBadge>
          ))}
        </TalentList>
        
        <BioSection>
            <h3>자기소개 및 경력</h3>
            <p style={{marginTop: '10px', lineHeight: '1.6'}}>{profile.bio}</p>
        </BioSection>
        
        {/* 💡 버튼 추가된 부분 */}
        <ButtonGroup>
            {isMyProfile ? (
                // 내 프로필일 경우 수정 버튼 표시
                <ChatButton onClick={() => navigate(`/profile/edit/${userId}`)} style={{backgroundColor: '#00ADB5'}}>
                    내 프로필 수정
                </ChatButton>
            ) : (
                // 타인 프로필일 경우 채팅 버튼 표시
                <ChatButton onClick={handleStartChat}>
                    💬 1:1 대화하기
                </ChatButton>
            )}
        </ButtonGroup>

      </Card>
      
    </ProfileContainer>
  );
};

export default ProfileDetailPage;