import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import io from 'socket.io-client';
import styled from 'styled-components';
import api from '../api';
import { useAuth } from '../hooks/useAuth'; 

const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || process.env.REACT_APP_API_URL || 'http://localhost:3000';
const socket = io(SOCKET_URL);

const ChatPage = () => {
    const { userId: partnerId } = useParams();
    const { user, token } = useAuth(); // 토큰 필요함!
    const navigate = useNavigate();
    
    const [currentMessage, setCurrentMessage] = useState("");
    const [messageList, setMessageList] = useState([]);
    const scrollRef = useRef(); 

    const myId = user ? user.id : null;
    const roomId = myId && partnerId ? [String(myId), String(partnerId)].sort().join('_') : null;

    // 1. 방 입장 & 🚨 [추가됨] 지난 대화 불러오기
    useEffect(() => {
        if (roomId && token) {
            // 소켓 방 입장
            socket.emit("join_room", roomId);
            console.log(`🏠 채팅방 입장: ${roomId}`);

            // DB에서 지난 대화 가져오기
            api.get(`/api/messages/${roomId}`, {
                headers: { Authorization: `Bearer ${token}` }
            })
            .then((res) => {
                console.log("📂 지난 대화 로드:", res.data);
                setMessageList(res.data); // 기존 메시지 덮어쓰기
            })
            .catch((err) => console.error("대화 로드 실패:", err));
        }
    }, [roomId, token]);

    // 2. 실시간 메시지 받기
    useEffect(() => {
        const receiveHandler = (data) => {
            setMessageList((list) => [...list, data]);
        };
        socket.on("receive_message", receiveHandler);
        return () => socket.off("receive_message", receiveHandler);
    }, []);

    // 3. 스크롤 자동 내리기
    useEffect(() => {
        scrollRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messageList]);

    const sendMessage = async () => {
        if (currentMessage !== "" && user) {
            const messageData = {
                room: roomId,
                author: user.nickname,
                authorId: user.id,
                message: currentMessage,
                time: new Date().getHours() + ":" + String(new Date().getMinutes()).padStart(2, "0"),
            };

            // 소켓 전송 (서버가 받아서 DB에도 저장함)
            await socket.emit("send_message", messageData);
            
            setMessageList((list) => [...list, messageData]);
            setCurrentMessage("");
        }
    };

    if (!user) return <div style={{padding:'50px'}}>로그인 후 이용해주세요.</div>;

    return (
        <Container>
            <ChatHeader>
                <BackButton onClick={() => navigate(-1)}>🔙</BackButton>
                <Title>User {partnerId}님과의 채팅</Title>
            </ChatHeader>
            
            <ChatBody>
                <Notice>매칭 축하드려요! 🎉<br/>대화를 시작해보세요.</Notice>
                {messageList.map((msg, index) => {
                    const isMe = String(msg.authorId) === String(user.id);
                    return (
                        <MessageContainer key={index} isMe={isMe}>
                            <MessageBubble isMe={isMe}>
                                <p>{msg.message}</p>
                                <Time>{msg.time}</Time>
                            </MessageBubble>
                        </MessageContainer>
                    );
                })}
                <div ref={scrollRef} />
            </ChatBody>

            <ChatFooter>
                <Input 
                    type="text" 
                    value={currentMessage}
                    placeholder="메시지 입력..."
                    onChange={(e) => setCurrentMessage(e.target.value)}
                    onKeyPress={(e) => e.key === "Enter" && sendMessage()}
                />
                <SendButton onClick={sendMessage}>전송</SendButton>
            </ChatFooter>
        </Container>
    );
};

// --- 스타일 (기존과 동일) ---
const Container = styled.div` width: 100%; max-width: 600px; height: 80vh; margin: 20px auto; border: 1px solid #ddd; border-radius: 15px; display: flex; flex-direction: column; background: #fff; `;
const ChatHeader = styled.div` background: #00ADB5; padding: 15px; color: white; display: flex; align-items: center; gap: 15px; `;
const BackButton = styled.button` background: none; border: none; color: white; font-size: 1.5rem; cursor: pointer; `;
const Title = styled.h2` margin: 0; font-size: 1.2rem; `;
const ChatBody = styled.div` flex: 1; padding: 20px; background: #f4f7f6; overflow-y: auto; display: flex; flex-direction: column; gap: 10px; `;
const Notice = styled.div` text-align: center; color: #888; font-size: 0.9rem; margin-bottom: 20px; `;
const MessageContainer = styled.div` display: flex; justify-content: ${props => props.isMe ? "flex-end" : "flex-start"}; `;
const MessageBubble = styled.div` padding: 10px 15px; border-radius: 15px; background: ${props => props.isMe ? "#00ADB5" : "#fff"}; color: ${props => props.isMe ? "white" : "#333"}; max-width: 70%; box-shadow: 0 1px 2px rgba(0,0,0,0.1); `;
const Time = styled.span` font-size: 0.7rem; margin-left: 5px; opacity: 0.7; `;
const ChatFooter = styled.div` padding: 10px; background: white; border-top: 1px solid #eee; display: flex; gap: 10px; `;
const Input = styled.input` flex: 1; padding: 10px; border: 1px solid #ddd; border-radius: 20px; outline: none; `;
const SendButton = styled.button` padding: 10px 20px; background: #D64560; color: white; border: none; border-radius: 20px; cursor: pointer; font-weight: bold; `;

export default ChatPage;
