import React, { useState, useRef, useEffect } from 'react';
import { Send, Image as ImageIcon, X, Loader2, Bot, User as UserIcon, Paperclip, Download } from 'lucide-react';
import { WaveBackground } from './components/WaveBackground';
import { StarRating } from './components/StarRating';
import { sendMessageToGemini } from './services/geminiService';
import { Message, Sender } from './types';

const App: React.FC = () => {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      text: 'Olá! Eu sou a VKAI. Envie uma imagem e me diga como você gostaria de editá-la (ex: "adicione um gato", "transforme em desenho").',
      sender: Sender.Bot,
      timestamp: Date.now(),
    },
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<{ data: string; type: string } | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedFile({
          data: reader.result as string,
          type: file.type,
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const clearFile = () => {
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleDownload = (imageUrl: string) => {
    const link = document.createElement('a');
    link.href = imageUrl;
    link.download = `vkai-edit-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleSend = async () => {
    if ((!input.trim() && !selectedFile) || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: input,
      sender: Sender.User,
      image: selectedFile?.data,
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    const currentFile = selectedFile; // Capture current file
    clearFile(); // Clear for next message
    setIsLoading(true);

    try {
      const response = await sendMessageToGemini(
        userMessage.text,
        currentFile?.data,
        currentFile?.type
      );

      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: response.text,
        sender: Sender.Bot,
        image: response.generatedImage,
        timestamp: Date.now(),
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch (error) {
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: "Desculpe, ocorreu um erro ao processar sua solicitação. Tente novamente.",
        sender: Sender.Bot,
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFeedback = (rating: number) => {
    console.log(`User gave ${rating} stars feedback`);
    // Here you would typically send this to an analytics service
  };

  return (
    <div className="relative w-full h-screen flex flex-col items-center justify-center overflow-hidden font-sans">
      <WaveBackground />

      {/* Main Container */}
      <div className="z-10 w-full max-w-4xl h-full md:h-[90vh] flex flex-col md:rounded-2xl bg-black/30 backdrop-blur-lg border border-white/10 shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-white/10 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center shadow-lg">
              <Bot className="text-white w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white tracking-tight">VKAI</h1>
              <p className="text-xs text-blue-200 font-medium">Edição de Imagem Inteligente</p>
            </div>
          </div>
          <div className="hidden md:block">
            <StarRating onRate={handleFeedback} />
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-6 custom-scrollbar">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex w-full ${msg.sender === Sender.User ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`flex max-w-[85%] md:max-w-[70%] gap-3 ${msg.sender === Sender.User ? 'flex-row-reverse' : 'flex-row'}`}>
                
                {/* Avatar */}
                <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                  msg.sender === Sender.User ? 'bg-blue-600' : 'bg-purple-600'
                }`}>
                  {msg.sender === Sender.User ? <UserIcon size={16} /> : <Bot size={16} />}
                </div>

                {/* Message Bubble */}
                <div className={`flex flex-col gap-2 p-4 rounded-2xl shadow-md ${
                  msg.sender === Sender.User 
                    ? 'bg-blue-600 text-white rounded-tr-none' 
                    : 'bg-gray-800/80 text-gray-100 rounded-tl-none border border-white/5'
                }`}>
                  {msg.image && (
                    <div className="relative mb-2 rounded-lg overflow-hidden border border-white/10 group">
                      <img src={msg.image} alt="Content" className="w-full h-auto max-h-80 object-contain bg-black/20" />
                      <button
                        onClick={() => handleDownload(msg.image!)}
                        className="absolute top-2 right-2 p-2 bg-black/50 hover:bg-black/70 text-white rounded-full backdrop-blur-md transition-all duration-200 shadow-lg opacity-100 md:opacity-0 md:group-hover:opacity-100 z-10"
                        title="Baixar imagem"
                      >
                        <Download size={18} />
                      </button>
                    </div>
                  )}
                  {msg.text && <p className="whitespace-pre-wrap leading-relaxed">{msg.text}</p>}
                </div>
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start w-full animate-pulse">
               <div className="flex gap-3 max-w-[70%]">
                 <div className="w-8 h-8 rounded-full bg-purple-600 flex items-center justify-center">
                    <Bot size={16} />
                 </div>
                 <div className="bg-gray-800/80 p-4 rounded-2xl rounded-tl-none flex items-center gap-2 border border-white/5">
                    <Loader2 className="animate-spin text-purple-400" size={18} />
                    <span className="text-sm text-gray-300">A VKAI está criando...</span>
                 </div>
               </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Footer (Mobile Rating & Input) */}
        <div className="flex flex-col bg-white/5 border-t border-white/10 backdrop-blur-md">
           {/* Mobile Rating (Visible only on small screens) */}
           <div className="md:hidden w-full flex justify-center py-2 border-b border-white/5">
              <StarRating onRate={handleFeedback} />
           </div>

          {/* File Preview */}
          {selectedFile && (
            <div className="px-4 pt-3 flex items-center gap-3">
              <div className="relative group">
                <div className="w-16 h-16 rounded-lg overflow-hidden border border-blue-400 shadow-lg">
                  <img src={selectedFile.data} alt="Preview" className="w-full h-full object-cover" />
                </div>
                <button
                  onClick={clearFile}
                  className="absolute -top-2 -right-2 bg-red-500 hover:bg-red-600 text-white rounded-full p-1 shadow-md transition-colors"
                >
                  <X size={12} />
                </button>
              </div>
              <span className="text-sm text-blue-200 font-medium">Imagem anexada</span>
            </div>
          )}

          {/* Input Bar */}
          <div className="p-4 flex items-end gap-3">
            <div className="flex-1 relative bg-gray-900/50 rounded-xl border border-white/10 focus-within:border-blue-500/50 focus-within:ring-1 focus-within:ring-blue-500/30 transition-all">
               <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="image/*"
                className="hidden"
              />
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="absolute left-3 bottom-3 text-gray-400 hover:text-blue-400 transition-colors p-1 hover:bg-white/5 rounded-md"
                title="Adicionar imagem"
              >
                <Paperclip size={20} />
              </button>
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                placeholder="Digite o que você quer fazer com a imagem..."
                className="w-full bg-transparent text-white placeholder-gray-500 pl-12 pr-4 py-3.5 min-h-[52px] max-h-32 resize-none focus:outline-none text-sm md:text-base"
                rows={1}
              />
            </div>
            
            <button
              onClick={handleSend}
              disabled={isLoading || (!input.trim() && !selectedFile)}
              className={`p-3.5 rounded-xl flex items-center justify-center transition-all duration-300 shadow-lg ${
                isLoading || (!input.trim() && !selectedFile)
                  ? 'bg-gray-700 text-gray-500 cursor-not-allowed'
                  : 'bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:scale-105 hover:shadow-blue-500/30'
              }`}
            >
              {isLoading ? <Loader2 size={20} className="animate-spin" /> : <Send size={20} />}
            </button>
          </div>
        </div>
      </div>
      
      {/* Footer signature */}
      <div className="absolute bottom-2 right-4 text-[10px] text-white/20 pointer-events-none">
        Powered by VKAI (Gemini)
      </div>
    </div>
  );
};

export default App;