import React, { useState } from 'react';
import styled from 'styled-components';

// --- 스타일 정의 (그대로 유지) ---
const TagSearchContainer = styled.div`
  display: flex; flex-direction: column; align-items: center; padding: 80px 20px;
  min-height: 80vh; background-color: #f8f8f8;
`;
const Title = styled.h1` color: #D64560; margin-bottom: 20px; `;
const Subtitle = styled.p` color: #555; margin-bottom: 40px; `;
const TagInput = styled.input`
  padding: 10px 15px; width: 100%; max-width: 400px;
  border: 2px solid #00ADB5; border-radius: 25px; margin-bottom: 30px;
  font-size: 1.1em; text-align: center;
  &:focus { outline: none; border-color: #D64560; }
`;
const TagButton = styled.button`
  background-color: ${props => props.selected ? '#00ADB5' : '#ccc'};
  color: ${props => props.selected ? 'white' : '#333'};
  padding: 8px 15px; border: none; border-radius: 20px; margin: 5px;
  cursor: pointer; transition: background-color 0.3s;
  &:disabled { cursor: not-allowed; opacity: 0.6; }
`;
const StartButton = styled.button`
  background-color: #D64560; color: white; padding: 15px 40px;
  border: none; border-radius: 50px; font-size: 1.2em; margin-top: 40px; cursor: pointer;
  &:disabled { background-color: #ccc; cursor: not-allowed; }
  &:hover:not(:disabled) { background-color: #b83b52; }
`;

const presetTags = ['프로그래밍', '외국어', '디자인', '음악', '운동', '요리', '마케팅'];

const MatchingTags = ({ onStartMatch }) => {
  const [selectedTags, setSelectedTags] = useState([]);
  const [inputValue, setInputValue] = useState(''); 

  const toggleTag = (tag) => {
    setSelectedTags(prev => 
      prev.includes(tag) ? prev.filter(t => t !== tag) : (prev.length < 3 ? [...prev, tag] : prev)
    );
  };

  const handleInputKeyDown = (e) => {
    if (e.key === 'Enter' && inputValue.trim() !== '') {
        if (selectedTags.length >= 3) {
            alert("태그는 최대 3개까지만 선택 가능합니다.");
            return;
        }
        if (!selectedTags.includes(inputValue.trim())) {
            setSelectedTags([...selectedTags, inputValue.trim()]);
        }
        setInputValue(''); 
    }
  };

  const handleStart = () => {
    if (onStartMatch) {
        onStartMatch(selectedTags);
    }
  };

  return (
    <TagSearchContainer>
      <Title>원하는 재능 태그를 선택해주세요</Title>
      <Subtitle>최대 3개까지 선택하여 정밀하게 매칭할 수 있습니다.</Subtitle>
      
      <TagInput 
        placeholder="직접 태그 입력 후 Enter (예: 포토샵)" 
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        onKeyDown={handleInputKeyDown}
      />
      
      <div>
        {presetTags.map(tag => (
          <TagButton 
            key={tag} 
            selected={selectedTags.includes(tag)}
            onClick={() => toggleTag(tag)}
            disabled={selectedTags.length >= 3 && !selectedTags.includes(tag)}
          >
            #{tag}
          </TagButton>
        ))}
        {selectedTags.filter(tag => !presetTags.includes(tag)).map(tag => (
             <TagButton key={tag} selected={true} onClick={() => toggleTag(tag)}>
               #{tag}
             </TagButton>
        ))}
      </div>
      
      <StartButton onClick={handleStart} disabled={selectedTags.length === 0}>
        매칭 시작 ({selectedTags.length}/3) →
      </StartButton>
    </TagSearchContainer>
  );
};

export default MatchingTags;

// =================================================================
// 💡 [수정됨] 점수 계산 로직 (기본 점수 추가!)
// =================================================================
export const calculateMatchingScore = (me, you) => {
    let score = 10; // 기본 점수 (참가상)

    if (!me || !you) return score;

    // 💡 데이터 정리 헬퍼 함수
    const normalizeTags = (data) => {
        if (!data) return [];
        let arr = data;
        
        // 문자열로 왔으면 배열로 변환
        if (typeof data === 'string') {
            try { arr = JSON.parse(data); } catch { arr = data.split(','); }
        }
        
        // 배열 아니면 빈 배열 반환
        if (!Array.isArray(arr)) return [];

        // 🚨 [핵심] 공백 제거 + 소문자 변환 (비교 정확도 UP)
        return arr.map(t => String(t).trim().toLowerCase()); 
    };

    const myTags = normalizeTags(me.tags);
    const yourTags = normalizeTags(you.tags);

    // 🔍 [디버깅] 콘솔에서 비교 과정 확인 (F12 눌러서 확인 가능)
    console.log(`내 태그: [${myTags}] vs 상대 태그: [${yourTags}]`);

    // 교집합 찾기
    const commonTags = myTags.filter(tag => yourTags.includes(tag));
    
    // 태그 하나당 20점 추가
    score += (commonTags.length * 20);

    // MBTI 같으면 10점 추가
    if (me.mbti && you.mbti && me.mbti === you.mbti) {
        score += 10;
    }

    return Math.min(score, 100); // 100점 만점
};