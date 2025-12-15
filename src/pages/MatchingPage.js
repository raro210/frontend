import React, { useState, useEffect } from 'react';
import styled, { keyframes } from 'styled-components';
import { useNavigate } from 'react-router-dom'; 
import { useAuth } from '../hooks/useAuth';
// 💡 MatchingTags에서 점수 계산 함수 가져오기
import MatchingTags, { calculateMatchingScore } from './MatchingTags'; 
import { getCandidates, swipe } from '../api/match';


// --- [Styled Components 정의] ---
const pulse = keyframes`
  0% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.1); opacity: 0.7; }
  100% { transform: scale(1); opacity: 1; }
`;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 80vh;
  text-align: center;
  padding: 20px;
`;

const WaitingCircle = styled.div`
  width: 150px;
  height: 150px;
  border: 8px solid #00ADB5; 
  border-top-color: transparent; 
  border-radius: 50%;
  animation: ${pulse} 1.5s infinite ease-in-out;
  margin-bottom: 25px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2em;
  color: #D64560;
  font-weight: bold;
`;

const StatusText = styled.p`
  font-size: 1.5em;
  color: #555;
  margin-bottom: 30px;
`;

const Button = styled.button` 
  background-color: ${props => props.danger ? '#FF6347' : '#00ADB5'}; 
  color: white;
  padding: 12px 30px;
  border: none;
  border-radius: 50px;
  font-size: 1.1em;
  cursor: pointer;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.3);
  transition: all 0.3s ease;
  margin: 0 10px;
  
  &:hover {
    background-color: ${props => props.danger ? '#E5533D' : '#008891'};
    transform: translateY(-2px);
  }
  &:disabled {
    background-color: #ccc;
    cursor: not-allowed;
  }
`;

const CandidateCard = styled.div`
  background: white;
  padding: 30px;
  border-radius: 20px;
  box-shadow: 0 10px 25px rgba(0,0,0,0.1);
  max-width: 400px;
  width: 100%;
  text-align: center;
`;

const ProfileImage = styled.img`
  width: 120px;
  height: 120px;
  border-radius: 50%;
  object-fit: cover;
  margin-bottom: 20px;
  border: 3px solid #00ADB5;
`;

const Name = styled.h2`
  margin: 0 0 10px 0;
  color: #333;
`;

const Bio = styled.p`
  color: #666;
  margin-bottom: 20px;
  line-height: 1.5;
`;

const Tags = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
  margin-bottom: 30px;
`;

const Tag = styled.span`
  background: #f0f2f5;
  color: #555;
  padding: 5px 10px;
  border-radius: 15px;
  font-size: 0.85rem;
`;
// --- [Styled Components 끝] ---


// 헬퍼 함수들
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
  return arr.map(t => String(t).trim());
};

const calculateAge = (birthDateString) => {
    if (!birthDateString) return 20; 
    const today = new Date();
    const birthDate = new Date(birthDateString);
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
        age--;
    }
    return age;
};


const MatchingPage = () => {
  const { token, user } = useAuth();
  const navigate = useNavigate();
  
  const [matchingStatus, setMatchingStatus] = useState('태그선택'); 
  const [candidates, setCandidates] = useState([]); 
  const [currentIndex, setCurrentIndex] = useState(0); 
  const [matchedUser, setMatchedUser] = useState(null); 

  // 1. 매칭 시작
  const startMatching = async (selectedTags) => {
      setMatchingStatus('대기'); 
      
      try {
          if (!token) {
              alert("로그인이 필요합니다.");
              navigate('/auth');
              return;
          }
          const headers = { Authorization: `Bearer ${token}` };

          // (1) 백엔드 요청 (일단 랜덤으로 데려옴)
          const candRes = await getCandidates();
          const rawCandidates = candRes.data;

          
          console.log("서버에서 가져온 후보 수:", rawCandidates.length);

          const myProfile = {
              tags: selectedTags,
              mbti: user?.mbti || '' 
          };

          // (2) 점수 계산 적용!
          const scoredCandidates = rawCandidates.map(person => {
              const pTags = parseTags(person.tags);
              const personData = { ...person, tags: pTags };
              
              // 💡 MatchingTags.js의 함수를 사용해 점수 계산
              // (함수가 없거나 에러나면 기본 0점)
              let score = 0;
              try {
                  score = calculateMatchingScore(myProfile, personData);
              } catch(e) {
                  score = 0; 
              }
              
              return { ...person, tags: pTags, score };
          })
          // 🚨 [중요] 필터링 완전 삭제! 점수가 0점이어도 무조건 보여줍니다.
          .sort((a, b) => b.score - a.score); // 점수 높은 순 정렬은 유지

          // (3) 상태 업데이트
          if (scoredCandidates.length > 0) {
              setTimeout(() => {
                  setCandidates(scoredCandidates);
                  setCurrentIndex(0); 
                  setMatchingStatus('진행중'); 
              }, 500);
          } else {
              console.log("후보가 0명입니다. (성별이 다르거나 이미 다 스와이프함)");
              setMatchingStatus('실패'); 
          }

      } catch (error) {
          console.error("매칭 로직 실패:", error);
          setMatchingStatus('실패');
      }
  };

  // 2. 스와이프 액션
  const handleSwipe = async (direction) => {
      if (currentIndex >= candidates.length) return;
      const targetUser = candidates[currentIndex];

      try {
        const response = await swipe({
          targetId: targetUser.id,
          direction: direction
        });


          if (response.data.isMatch) {
              setMatchedUser(targetUser);
              setMatchingStatus('성공');
          } else {
              showNextCandidate();
          }
      } catch (error) {
          console.error("스와이프 에러:", error);
          showNextCandidate();
      }
  };

  const showNextCandidate = () => {
      if (currentIndex < candidates.length - 1) {
          setCurrentIndex(prev => prev + 1);
      } else {
          setMatchingStatus('끝'); 
      }
  };

  
  // --- [화면 렌더링] ---
  if (matchingStatus === '태그선택') {
      return <MatchingTags onStartMatch={startMatching} />; 
  }
  
  if (matchingStatus === '대기') {
      return (
        <Container>
          <WaitingCircle>🔍</WaitingCircle>
          <StatusText>나와 딱 맞는 상대를 찾는 중...</StatusText>
        </Container>
      );
  }

  if (matchingStatus === '진행중') {
      const candidate = candidates[currentIndex];
      const age = calculateAge(candidate.birth_date);
      
      return (
        <Container>
          <StatusText>
              운명의 상대를 발견! (일치율: <span style={{color:'#D64560', fontWeight:'bold'}}>{candidate.score}점</span>)
          </StatusText>
          <CandidateCard>
            <ProfileImage 
                src={candidate.profile_image_url || "https://placehold.co/150x150?text=User"} 
                alt={candidate.nickname} 
            />
            <Name>{candidate.nickname} ({age}세)</Name>
            <p style={{color:'#888', fontSize:'0.9em', marginBottom:'10px'}}>{candidate.major_name || '학과 미입력'}</p>
            <Bio>{candidate.bio || "자기소개가 없습니다."}</Bio>
            
            <Tags>
              {candidate.tags.map((tag, idx) => <Tag key={idx}>#{tag}</Tag>)}
              {candidate.mbti && <Tag style={{backgroundColor:'#e3f2fd', color:'#1976d2'}}>#{candidate.mbti}</Tag>}
            </Tags>

            <div style={{ marginTop: '20px', display:'flex', justifyContent:'center' }}>
              <Button danger onClick={() => handleSwipe('nope')}>Pass</Button>
              <Button onClick={() => handleSwipe('like')}>Like</Button>
            </div>
          </CandidateCard>
        </Container>
      );
  }

  if (matchingStatus === '성공' && matchedUser) {
    return (
      <Container>
         <h1 style={{ color: '#00ADB5', fontSize: '2.5em' }}>🎉 매칭 성공! 🎉</h1>
         <StatusText>이제 대화를 시작해보세요!</StatusText>
         
         <CandidateCard>
            <ProfileImage 
                src={matchedUser.profile_image_url || "https://placehold.co/150x150?text=User"} 
                alt={matchedUser.nickname} 
            />
            <Name>{matchedUser.nickname}</Name>
            <Bio>{matchedUser.bio}</Bio>

            <Tags>
               {parseTags(matchedUser.tags).map((tag, idx) => (
                  <Tag key={idx} style={{backgroundColor: '#ffebee', color: '#d32f2f'}}>
                      #{tag}
                  </Tag>
               ))}
            </Tags>

            <div style={{ marginTop: '20px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
               <Button onClick={() => navigate(`/chat/${matchedUser.id}`)}>
                   💬 채팅하러 가기
               </Button>
               <Button danger onClick={() => window.location.reload()}>
                   다른 사람 더 찾기
               </Button>
            </div>
         </CandidateCard>
      </Container>
    );
  }

  return (
      <Container>
        <WaitingCircle style={{ borderColor: '#ccc', animation: 'none' }}>
            🏁
        </WaitingCircle>
        <StatusText>
            {matchingStatus === '실패' 
                ? "조건에 맞는 사람이 없어요 ㅠㅠ" 
                : "오늘의 추천이 끝났습니다."}
            <br/>나중에 다시 시도해주세요.
        </StatusText>
        <Button onClick={() => setMatchingStatus('태그선택')}>처음으로</Button>
      </Container>
  );
};

export default MatchingPage;