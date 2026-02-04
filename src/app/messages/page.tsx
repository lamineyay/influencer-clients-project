'use client';

import { useState } from 'react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { 
  Send, 
  Search, 
  MoreVertical,
  Phone,
  Video,
  Info
} from 'lucide-react';
import { mockConversations, mockMessages } from '@/lib/mock-data';

// Simuler un utilisateur connecté
const currentUser = {
  name: 'Emma Laurent',
  role: 'influencer' as const,
  avatar: '/avatars/emma.jpg'
};

export default function MessagesPage() {
  const [selectedConversation, setSelectedConversation] = useState<string | null>(
    mockConversations[0]?.id || null
  );
  const [newMessage, setNewMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  // Filtrer les conversations selon la recherche
  const filteredConversations = mockConversations.filter(conversation =>
    conversation.participants.some(participant =>
      participant.name.toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  // Conversation sélectionnée
  const activeConversation = mockConversations.find(
    conv => conv.id === selectedConversation
  );

  // Messages de la conversation active (simulation)
  const conversationMessages = selectedConversation ? mockMessages : [];

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedConversation) return;

    // TODO: Intégrer avec l'API backend
    console.log('Nouveau message:', {
      conversationId: selectedConversation,
      content: newMessage,
      senderId: 'current-user-id'
    });

    setNewMessage('');
    alert('Message envoyé ! (simulation)');
  };

  const getOtherParticipant = (conversation: typeof mockConversations[0]) => {
    return conversation.participants.find(p => p.name !== currentUser.name);
  };

  return (
    <DashboardLayout user={currentUser}>
      <div className="h-[calc(100vh-8rem)] flex">
        {/* Liste des conversations */}
        <div className="w-80 border-r bg-white flex flex-col">
          {/* En-tête */}
          <div className="p-4 border-b">
            <h1 className="text-xl font-semibold text-gray-900 mb-4">
              Messages
            </h1>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-900 h-4 w-4" />
              <Input
                placeholder="Rechercher une conversation..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-white text-gray-900"
              />
            </div>
          </div>

          {/* Liste des conversations */}
          <div className="flex-1 overflow-y-auto">
            {filteredConversations.length > 0 ? (
              <div className="space-y-1 p-2">
                {filteredConversations.map((conversation) => {
                  const otherParticipant = getOtherParticipant(conversation);
                  const isActive = selectedConversation === conversation.id;
                  
                  return (
                    <div
                      key={conversation.id}
                      onClick={() => setSelectedConversation(conversation.id)}
                      className={`p-3 rounded-lg cursor-pointer transition-colors ${
                        isActive 
                          ? 'bg-blue-50 border border-blue-200' 
                          : 'hover:bg-gray-50'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="relative">
                          <Avatar>
                            <AvatarImage src={otherParticipant?.avatar} />
                            <AvatarFallback>
                              {otherParticipant?.name.split(' ').map(n => n[0]).join('')}
                            </AvatarFallback>
                          </Avatar>
                          {/* Indicateur en ligne (simulation) */}
                          <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <h3 className="font-medium text-gray-900 truncate">
                              {otherParticipant?.name}
                            </h3>
                            <span className="text-xs text-gray-500">
                              {new Date(conversation.lastMessage.timestamp).toLocaleTimeString('fr-FR', {
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </span>
                          </div>
                          
                          <div className="flex items-center justify-between mt-1">
                            <p className="text-sm text-gray-600 truncate">
                              {conversation.lastMessage.content}
                            </p>
                            {conversation.unreadCount > 0 && (
                              <Badge className="ml-2 h-5 w-5 flex items-center justify-center p-0 text-xs">
                                {conversation.unreadCount}
                              </Badge>
                            )}
                          </div>
                          
                          <div className="mt-1">
                            <Badge variant="outline" className="text-xs">
                              {otherParticipant?.role === 'client' ? 'Client' : 'Influenceur'}
                            </Badge>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="p-8 text-center text-gray-500">
                <Search className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p>Aucune conversation trouvée</p>
              </div>
            )}
          </div>
        </div>

        {/* Zone de conversation */}
        <div className="flex-1 flex flex-col">
          {activeConversation ? (
            <>
              {/* En-tête de la conversation */}
              <div className="p-4 border-b bg-white flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Avatar>
                    <AvatarImage src={getOtherParticipant(activeConversation)?.avatar} />
                    <AvatarFallback>
                      {getOtherParticipant(activeConversation)?.name.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h2 className="font-semibold text-gray-900">
                      {getOtherParticipant(activeConversation)?.name}
                    </h2>
                    <p className="text-sm text-gray-600">
                      {getOtherParticipant(activeConversation)?.role === 'client' ? 'Client' : 'Influenceur'}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="sm">
                    <Phone className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm">
                    <Video className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm">
                    <Info className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 bg-gray-50">
                <div className="space-y-4">
                  {conversationMessages.map((message) => {
                    const isFromCurrentUser = message.senderId === 'current-user-id';
                    const sender = activeConversation.participants.find(
                      p => p.name === (isFromCurrentUser ? currentUser.name : getOtherParticipant(activeConversation)?.name)
                    );
                    
                    return (
                      <div
                        key={message.id}
                        className={`flex gap-3 ${isFromCurrentUser ? 'flex-row-reverse' : ''}`}
                      >
                        <Avatar className="h-8 w-8">
                          <AvatarImage src={sender?.avatar} />
                          <AvatarFallback className="text-xs">
                            {sender?.name.split(' ').map(n => n[0]).join('')}
                          </AvatarFallback>
                        </Avatar>
                        
                        <div className={`max-w-xs lg:max-w-md ${isFromCurrentUser ? 'text-right' : ''}`}>
                          <div
                            className={`rounded-2xl px-4 py-2 ${
                              isFromCurrentUser
                                ? 'bg-blue-600 text-white'
                                : 'bg-white border'
                            }`}
                          >
                            <p className="text-sm">{message.content}</p>
                          </div>
                          <p className="text-xs text-gray-500 mt-1">
                            {new Date(message.timestamp).toLocaleTimeString('fr-FR', {
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Zone de saisie */}
              <div className="p-4 bg-white border-t">
                <form onSubmit={handleSendMessage} className="flex gap-2">
                  <Input
                    placeholder="Tapez votre message..."
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    className="flex-1"
                  />
                  <Button type="submit" disabled={!newMessage.trim()}>
                    <Send className="h-4 w-4" />
                  </Button>
                </form>
              </div>
            </>
          ) : (
            /* État vide */
            <div className="flex-1 flex items-center justify-center bg-gray-50">
              <div className="text-center space-y-4">
                <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto">
                  <Send className="h-8 w-8 text-gray-400" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    Sélectionnez une conversation
                  </h3>
                  <p className="text-gray-600">
                    Choisissez une conversation dans la liste pour commencer à échanger
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
