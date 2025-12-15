import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import TagSelector from '../components/TagSelector';

// --- 스타일 컴포넌트 ---
const Container = styled.div`
  padding: 40px 20px;
  max-width: 600px;
  margin: 0 auto;
  text-align: center;
  background-color: white;
  border-radius: 12px;
  box-shadow: 0 4px 15px rgba(0,0,0,0.05);
  margin-top: 30px;
  margin-bottom: 30px;
`;
const Title = styled.h2` color: #00ADB5; margin-bottom: 30px; `;
const InputGroup = styled.div` margin-bottom: 20px; text-align: left; `;
const Label = styled.label` display: block; margin-bottom: 8px; font-weight: bold; color: #555; `;
const Input = styled.input`
  width: 100%; padding: 12px; border: 1px solid #ddd; border-radius: 8px;
  &:focus { border-color: #00ADB5; outline: none; }
`;
const TextArea = styled.textarea`
  width: 100%; padding: 12px; border: 1px solid #ddd; border-radius: 8px; min-height: 100px; resize: vertical;
  &:focus { border-color: #00ADB5; outline: none; }
`;
const Select = styled.select`
  width: 100%; padding: 12px; border: 1px solid #ddd; border-radius: 8px; background: white;
`;
const Button = styled.button`
  width: 100%; padding: 12px; background-color: #00ADB5; color: white;
  border: none; border-radius: 8px; font-size: 1.1rem; cursor: pointer; margin-top: 20px;
  &:hover { background-color: #008891; }
`;

const ProfileEditPage = () => {
  const { token } = useAuth();
  const navigate = useNavigate();

  // 입력값 상태
  const [nickname, setNickname] = useState('');
  const [bio, setBio] = useState('');
  const [mbti, setMbti] = useState([]);
  const [talentTags, setTalentTags] = useState([]);
  const [major, setMajor] = useState('');
  const [majorsList, setMajorsList] = useState([]);

  // 1. 초기 데이터 불러오기 (학과 목록 + 내 정보)
  useEffect(() => {
    const fetchData = async () => {
        try {
            // 학과 목록 가져오기
            const majorRes = await axios.get('http://localhost:3000/api/majors');
            setMajorsList(majorRes.data);

            // 내 정보 가져오기
            const meRes = await axios.get('http://localhost:3000/api/users/me', {
                headers: { Authorization: `Bearer ${token}` }
            });
            const user = meRes.data;

            // 받아온 정보 폼에 채워넣기
            setNickname(user.nickname);
            setBio(user.bio || '');
            setMajor(user.major_id || '');
            setMbti(user.mbti ? [user.mbti] : []);
            
            // 태그 파싱
            if (user.tags) {
                const parsedTags = typeof user.tags === 'string' 
                    ? (user.tags.startsWith('[') ? JSON.parse(user.tags) : user.tags.split(',')) 
                    : user.tags;
                setTalentTags(parsedTags);
            }

        } catch (e) {
            console.error("데이터 로딩 실패:", e);
            alert("정보를 불러오지 못했습니다. 로그인 상태를 확인해주세요.");
        }
    };
    if (token) fetchData();
  }, [token]);

  // 태그 토글 함수
  const handleTagToggle = (tag, limit) => {
    const setState = limit === 1 ? setMbti : setTalentTags;
    setState(prev => {
        if (prev.includes(tag)) return prev.filter(t => t !== tag);
        if (prev.length < limit) return limit === 1 ? [tag] : [...prev, tag];
        return prev;
    });
  };

  // 2. 수정 완료 버튼 클릭
  const handleSubmit = async () => {
      try {
          const updateData = {
              nickname,
              bio,
              majorId: major,
              mbti: mbti.join(''),
              tags: talentTags // 배열 그대로 보냄 (백엔드에서 합쳐줌)
          };

          await axios.put('http://localhost:3000/api/users/me', updateData, {
              headers: { Authorization: `Bearer ${token}` }
          });

          alert("수정이 완료되었습니다!");
          navigate('/mypage'); // 수정 후 마이페이지로 이동

      } catch (e) {
          console.error("수정 실패:", e);
          alert("수정에 실패했습니다.");
      }
  };

  return (
    <Container>
      <Title>프로필 수정</Title>
      
      <InputGroup>
        <Label>닉네임</Label>
        <Input value={nickname} onChange={(e) => setNickname(e.target.value)} />
      </InputGroup>

      <InputGroup>
        <Label>자기소개 (수정 시 AI가 태그를 다시 분석해요!)</Label>
        <TextArea value={bio} onChange={(e) => setBio(e.target.value)} />
      </InputGroup>

      <InputGroup>
        <Label>학과</Label>
        <Select value={major} onChange={(e) => setMajor(e.target.value)}>
            <option value="">선택안함</option>
            {Array.isArray(majorsList) && majorsList.map((m) => (
                <option key={m.id} value={m.id}>{m.college_name} - {m.major_name}</option>
            ))}
        </Select>
      </InputGroup>

      <InputGroup>
         <Label>MBTI</Label>
         <TagSelector type="mbti" selectedTags={mbti} onTagToggle={handleTagToggle} />
      </InputGroup>

      <InputGroup>
         <Label>관심 태그 (수동 선택)</Label>
         <TagSelector type="talent" selectedTags={talentTags} onTagToggle={handleTagToggle} />
      </InputGroup>

      <Button onClick={handleSubmit}>수정 완료</Button>
    </Container>
  );
};

export default ProfileEditPage;