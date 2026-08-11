import '@/styles/globals.css'
import type { AppProps } from 'next/app'
import { Inter } from 'next/font/google'
import { MessageCircle, X, Send, User, Bot, Phone } from 'lucide-react'
import { useState, useEffect, useRef } from 'react'
import { AdminProvider } from '../contexts/AdminContext'
import { useRouter } from 'next/router'

const inter = Inter({ subsets: ['latin'] })

// WhatsApp Chat Component
const WhatsAppChat = () => {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([
    {
      id: '1',
      text: 'Merhaba! Size nasıl yardımcı olabilirim? Mesajınızı yazın və WhatsApp\'ta sizinlə əlaqə saxlayacağıq.',
      sender: 'admin',
      time: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Check if current page is admin panel
  const isAdminPage = router.pathname.startsWith('/admin');

  // Don't render WhatsApp chat on admin pages
  if (isAdminPage) {
    return null;
  }

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendToWhatsApp = (userMessage: string) => {
    const phoneNumber = '+994503508463';
    const encodedMessage = encodeURIComponent(`Yeni mesaj saytdan: ${userMessage}`);
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodedMessage}`;
    window.open(whatsappUrl, '_blank');
  };

  const sendMessage = () => {
    if (message.trim()) {
      // Add user message to chat
      const userMsg = {
        id: Date.now().toString(),
        text: message,
        sender: 'user',
        time: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })
      };
      
      setMessages(prev => [...prev, userMsg]);
      setMessage('');
      setIsTyping(true);

      // Send to WhatsApp
      sendToWhatsApp(message);

      // Admin response after 2 seconds
      setTimeout(() => {
        const adminMsg = {
          id: (Date.now() + 1).toString(),
          text: 'Mesajınız WhatsApp\'a göndərildi! Tezliklə sizinlə əlaqə saxlayacağıq.',
          sender: 'admin',
          time: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })
        };
        
        setMessages(prev => [...prev, adminMsg]);
        setIsTyping(false);
      }, 2000);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      sendMessage();
    }
  };

  const openWhatsAppDirectly = () => {
    const phoneNumber = '+994503508463';
    const message = 'Merhaba! Size nasıl yardımcı olabilirim?';
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50">
      {/* Chat Window */}
      {isOpen && (
        <div className="mb-4 bg-white rounded-lg shadow-2xl border border-gray-200 w-72 sm:w-80 h-80 sm:h-96 flex flex-col max-w-[calc(100vw-2rem)] sm:max-w-none">
          {/* Header */}
          <div className="bg-green-600 text-white p-4 rounded-t-lg flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
                <MessageCircle className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <h3 className="font-semibold">WhatsApp Chat</h3>
                <p className="text-sm text-green-100">+994 50 350 84 63</p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-white hover:text-green-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Quick WhatsApp Button */}
          <div className="p-3 bg-green-50 border-b border-green-200">
            <button
              onClick={openWhatsAppDirectly}
              className="w-full bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center space-x-2"
            >
              <Phone className="w-4 h-4" />
              <span>WhatsApp-da danışın</span>
            </button>
          </div>

          {/* Chat Messages */}
          <div className="flex-1 overflow-y-auto p-4 bg-gray-50 space-y-3">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-xs px-3 py-2 rounded-lg ${
                    msg.sender === 'user'
                      ? 'bg-green-600 text-white'
                      : 'bg-white text-gray-800 border border-gray-200'
                  }`}
                >
                  <div className="flex items-center space-x-2 mb-1">
                    {msg.sender === 'user' ? (
                      <User className="w-4 h-4" />
                    ) : (
                      <Bot className="w-4 h-4" />
                    )}
                    <span className="text-xs opacity-75">
                      {msg.sender === 'user' ? 'Siz' : 'Admin'}
                    </span>
                  </div>
                  <p className="text-sm">{msg.text}</p>
                  <p className="text-xs opacity-75 mt-1 text-right">
                    {msg.time}
                  </p>
                </div>
              </div>
            ))}
            
            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-white text-gray-800 border border-gray-200 px-3 py-2 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <Bot className="w-4 h-4" />
                    <span className="text-xs opacity-75">Admin</span>
                  </div>
                  <p className="text-sm text-gray-500">Yazır...</p>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          {/* Message Input */}
          <div className="p-4 bg-white border-t border-gray-200">
            <div className="flex space-x-2">
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Mesajınızı yazın və WhatsApp'a göndərin..."
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
              <button
                onClick={sendMessage}
                disabled={!message.trim()}
                className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center space-x-1"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* WhatsApp Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="bg-green-600 hover:bg-green-700 text-white p-3 sm:p-4 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-110"
        title="WhatsApp ilə əlaqə saxlayın"
      >
        <MessageCircle className="w-5 h-5 sm:w-6 sm:h-6" />
      </button>
    </div>
  );
};

export default function App({ Component, pageProps }: AppProps) {
  return (
    <AdminProvider>
    <main className={inter.className}>
      <Component {...pageProps} />
      {/* <WhatsAppChat /> */}
    </main>
    </AdminProvider>
  )
}
