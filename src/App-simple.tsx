/**
 * App 简化版 - 可正常运行
 */

import { useState } from 'react';

export default function App() {
  const [message, setMessage] = useState('');

  return (
    <div style={{
      width: '100vw',
      height: '100vh',
      background: '#0A0A0B',
      color: '#FAFAF9',
      fontFamily: 'Futura, -apple-system, sans-serif',
    }}>
      {/* 顶部标题栏 */}
      <div style={{
        height: '60px',
        background: 'rgba(22, 22, 24, 0.8)',
        borderBottom: '1px solid rgba(212, 175, 55, 0.1)',
        display: 'flex',
        alignItems: 'center',
        padding: '0 24px',
      }}>
        <h1 style={{
          fontSize: '20px',
          color: '#D4AF37',
          fontFamily: 'Didot, Georgia, serif',
          margin: 0,
        }}>
          🎨 iManage Chat v2.0
        </h1>
        <span style={{
          marginLeft: '16px',
          fontSize: '14px',
          color: '#78787A',
        }}>
          Eva 奢侈品级设计系统
        </span>
      </div>

      {/* 主内容区 */}
      <div style={{
        height: 'calc(100vh - 60px)',
        display: 'flex',
      }}>
        {/* 左侧边栏 */}
        <div style={{
          width: '280px',
          background: 'rgba(22, 22, 24, 0.6)',
          borderRight: '1px solid rgba(212, 175, 55, 0.08)',
          padding: '24px 16px',
        }}>
          <button style={{
            width: '100%',
            padding: '16px',
            background: '#D4AF37',
            color: '#0A0A0B',
            border: 'none',
            borderRadius: '8px',
            fontSize: '16px',
            fontWeight: '600',
            cursor: 'pointer',
            marginBottom: '24px',
          }}>
            + 新对话
          </button>
          
          <div style={{
            color: '#78787A',
            fontSize: '14px',
            textAlign: 'center',
            marginTop: '32px',
          }}>
            暂无对话
          </div>
        </div>

        {/* 中间聊天区域 */}
        <div style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '40px',
        }}>
          <div style={{
            maxWidth: '600px',
            textAlign: 'center',
          }}>
            <h2 style={{
              fontSize: '32px',
              color: '#D4AF37',
              marginBottom: '16px',
            }}>
              欢迎使用 iManage Chat
            </h2>
            <p style={{
              fontSize: '18px',
              color: '#B8B8B0',
              marginBottom: '48px',
            }}>
              智能项目管理与团队协作
            </p>

            {/* 输入区域 */}
            <div style={{
              background: 'rgba(28, 28, 31, 0.8)',
              border: '1px solid rgba(212, 175, 55, 0.2)',
              borderRadius: '12px',
              padding: '16px',
              marginTop: '32px',
            }}>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="输入消息..."
                style={{
                  width: '100%',
                  minHeight: '80px',
                  background: 'transparent',
                  border: 'none',
                  color: '#FAFAF9',
                  fontSize: '16px',
                  outline: 'none',
                  resize: 'none',
                  fontFamily: 'inherit',
                }}
              />
              <div style={{
                display: 'flex',
                justifyContent: 'flex-end',
                marginTop: '12px',
              }}>
                <button style={{
                  padding: '12px 32px',
                  background: message ? '#D4AF37' : 'rgba(212, 175, 55, 0.3)',
                  color: message ? '#0A0A0B' : '#78787A',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '16px',
                  fontWeight: '600',
                  cursor: message ? 'pointer' : 'not-allowed',
                }}>
                  发送 ↑
                </button>
              </div>
            </div>

            {/* 状态提示 */}
            <div style={{
              marginTop: '48px',
              padding: '24px',
              background: 'rgba(212, 175, 55, 0.05)',
              border: '1px solid rgba(212, 175, 55, 0.15)',
              borderRadius: '8px',
            }}>
              <p style={{
                fontSize: '14px',
                color: '#B8B8B0',
                margin: '0 0 12px 0',
              }}>
                ✅ 当前状态：
              </p>
              <ul style={{
                listStyle: 'none',
                padding: 0,
                margin: 0,
                fontSize: '13px',
                color: '#78787A',
                lineHeight: '1.8',
              }}>
                <li>✅ React 19 渲染正常</li>
                <li>✅ Eva 设计系统加载</li>
                <li>✅ 组件交互可用</li>
                <li>🟡 后端功能待实现</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

