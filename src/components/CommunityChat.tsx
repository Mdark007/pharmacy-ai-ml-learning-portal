"use client";
import React, { useState, useEffect, useRef } from 'react';
import { 
  MessageSquare, Send, Search, Trash2, Paperclip, Smile, Crown, Clock, 
  Pin, X, Users, Sparkles, Brain, Activity, Info, ChevronRight, Check,
  AlertCircle, ShieldAlert, Award
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { StudentProfile } from '../types';
import { db } from '../lib/firebase';
import { collection, onSnapshot, addDoc, doc, updateDoc, deleteDoc, query, orderBy, limit, setDoc } from 'firebase/firestore';

interface ClassmateStatus {
  id: string;
  name: string;
  avatarColor: string;
  role: string;
  status: 'online' | 'away' | 'offline';
  activity: string;
}

interface ChatReaction {
  emoji: string;
  count: number;
  users: string[]; // List of names who reacted
}

interface ChatMessage {
  id: string;
  channelId: string;
  senderId: string;
  senderName: string;
  senderRole: string;
  senderAvatarColor: string;
  text: string;
  timestamp: string; // ISO string
  isPinned: boolean;
  attachment?: {
    type: 'molecule' | 'chart' | 'code';
    title: string;
    description: string;
    data: string;
  };
  reactions: ChatReaction[];
  groundingSources?: { title: string; url: string }[];
}

interface ChatChannel {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
}

interface CommunityChatProps {
  student: StudentProfile;
  classmates: any[];
  theme: 'light' | 'dark';
}

const PRESET_CHANNELS: ChatChannel[] = [
  { 
    id: 'general', 
    name: 'general-academic', 
    description: 'General study group discussion, campus news, and pharmaceutical research.',
    icon: <MessageSquare className="h-3.5 w-3.5" />
  },
  { 
    id: 'gnn-design', 
    name: 'gnn-molecular-design', 
    description: 'Graph Neural Networks (GNNs), adjacency matrix configurations, and molecule assembly.',
    icon: <Brain className="h-3.5 w-3.5" />
  },
  { 
    id: 'pkpd-simulation', 
    name: 'pkpd-clinical-dosing', 
    description: 'Pharmacokinetics & Pharmacodynamics, clearance rates, half-life formulas, and dosing intervals.',
    icon: <Activity className="h-3.5 w-3.5" />
  },
  { 
    id: 'quiz-prep', 
    name: 'exam-apothecary-prep', 
    description: 'Collaborative preparation for MCQ quizzes, pharmacology models, and study notes sharing.',
    icon: <Award className="h-3.5 w-3.5" />
  },
  {
    id: 'gemini-tutor',
    name: 'ask-gemini-grounding',
    description: 'Real-time pharmaceutical clinical guidelines, drug trials, and chemical queries powered by Gemini 3.5 with Google Search Grounding.',
    icon: <Sparkles className="h-3.5 w-3.5 text-amber-400 animate-pulse" />
  }
];

const PRESET_ATTACHMENTS = [
  {
    type: 'molecule' as const,
    title: 'Caffeine Molecule Graph (GNN)',
    description: 'SMILES: CN1C=NC2=C1C(=O)N(C(=O)N2C)C - 2D Molecular Adjacency Model',
    data: 'C8H10N4O2'
  },
  {
    type: 'chart' as const,
    title: 'Steady State Dosing Concentration Curve',
    description: 'Half-life: 4.5h | Clearance: 0.38 L/h | High peak accumulation ratio',
    data: 'Cp vs Time Model'
  },
  {
    type: 'code' as const,
    title: 'SMILES Parser Hook (RDKit / PyTorch)',
    description: 'Extracts node features & edge indices dynamically for graph neural inputs',
    data: 'def smiles_to_graph(smiles_str): ...'
  }
];

const REACTION_OPTIONS = ['Thumbs Up', 'Heart', 'Fire', 'Lab', 'Brain', 'Celebrate', 'Surprise', 'Clap'];

export default function CommunityChat({ student, classmates, theme }: CommunityChatProps) {
  const isDark = theme === 'dark';
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load classmates statuses with randomized academic activities
  const [onlineStatuses, setOnlineStatuses] = useState<ClassmateStatus[]>([]);
  const [channels] = useState<ChatChannel[]>(PRESET_CHANNELS);
  const [activeChannelId, setActiveChannelId] = useState<string>('general');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [messageText, setMessageText] = useState<string>('');
  
  // Modals & Popups state
  const [showEmojiPicker, setShowEmojiPicker] = useState<boolean>(false);
  const [showAttachmentSelector, setShowAttachmentSelector] = useState<boolean>(false);
  const [selectedAttachment, setSelectedAttachment] = useState<typeof PRESET_ATTACHMENTS[number] | null>(null);
  
  // Typing indicator
  const [typingUser, setTypingUser] = useState<string | null>(null);

  // Loaded/stored messages
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  // Initialize classmate statuses
  useEffect(() => {
    const defaultStatuses: ClassmateStatus[] = classmates.map((c, idx) => {
      const activities = [
        'Lab: Simulating GNNs',
        'Balancing PK/PD curve',
        'Tuning circuit logic',
        'Studying pharmacology',
        'Analyzing molecular weight',
        'Testing SMILES syntax',
        'Taking practice quiz'
      ];
      const statuses: ('online' | 'away')[] = ['online', 'away'];
      
      // Fixed deterministic parameters based on name
      const randAct = activities[c.name.charCodeAt(0) % activities.length];
      const randStatus = idx === 1 || idx === 4 ? 'away' : 'online';

      return {
        id: c.id,
        name: c.name,
        avatarColor: c.avatarColor || 'bg-slate-700',
        role: c.role || 'student',
        status: randStatus,
        activity: randAct
      };
    });
    setOnlineStatuses(defaultStatuses);
  }, [classmates]);

  // Load and subscribe to real-time chat messages from Firestore
  useEffect(() => {
    if (!db) {
      // Fallback to localStorage if Firestore is not initialized
      const stored = localStorage.getItem('mrips_community_chat_messages');
      if (stored) {
        setMessages(JSON.parse(stored));
      } else {
        const initialSeed = getInitialSeeds();
        setMessages(initialSeed);
        localStorage.setItem('mrips_community_chat_messages', JSON.stringify(initialSeed));
      }
      return;
    }

    const q = query(collection(db, 'chat_messages'), orderBy('timestamp', 'asc'), limit(150));
    const unsubscribe = onSnapshot(q, async (snapshot) => {
      const msgs: ChatMessage[] = [];
      snapshot.forEach((doc) => {
        msgs.push({ id: doc.id, ...doc.data() } as ChatMessage);
      });

      if (msgs.length === 0) {
        // Seed initial messages to Firestore
        const initialSeed = getInitialSeeds();
        for (const msg of initialSeed) {
          const { id, ...data } = msg;
          await setDoc(doc(db, 'chat_messages', id), data);
        }
      } else {
        setMessages(msgs);
      }
    }, (error) => {
      console.error("Error subscribing to Firestore messages, falling back to localStorage:", error);
      const stored = localStorage.getItem('mrips_community_chat_messages');
      if (stored) {
        setMessages(JSON.parse(stored));
      }
    });

    return () => unsubscribe();
  }, []);

  const getInitialSeeds = (): ChatMessage[] => {
    return [
      // General Channel
      {
        id: 'seed-1',
        channelId: 'general',
        senderId: 'c3',
        senderName: 'Dr. Priya Patel',
        senderRole: 'PhD',
        senderAvatarColor: 'bg-rose-600',
        text: 'Welcome to the MRIPS CODEX Community Study Room! 🔬 This is our central scientific chat module where we collaborate on drug discovery models, clarify laboratory parameters, and coordinate our academic tasks.',
        timestamp: new Date(Date.now() - 3600000 * 4).toISOString(),
        isPinned: true,
        reactions: [{ emoji: '🔬', count: 4, users: ['Ananya Sharma', 'Rahul Verma', 'Amit Das', 'Srinivas Rao'] }]
      },
      {
        id: 'seed-2',
        channelId: 'general',
        senderId: 'c2',
        senderName: 'Rahul Verma',
        senderRole: 'student',
        senderAvatarColor: 'bg-amber-600',
        text: 'Thanks, Dr. Priya! The interface is incredible. I managed to score 100% on the RDKit Syntax Sprint using some graph classification rules.',
        timestamp: new Date(Date.now() - 3600000 * 3.5).toISOString(),
        isPinned: false,
        reactions: [{ emoji: '👏', count: 2, users: ['Ananya Sharma', 'Dr. Priya Patel'] }]
      },
      {
        id: 'seed-3',
        channelId: 'general',
        senderId: 'c1',
        senderName: 'Ananya Sharma',
        senderRole: 'student',
        senderAvatarColor: 'bg-purple-600',
        text: 'Does anyone want to review the pharmacokinetic clearance variables tonight? The steady-state concentration curve levels are tricky.',
        timestamp: new Date(Date.now() - 3600000 * 3).toISOString(),
        isPinned: false,
        reactions: [{ emoji: '🧠', count: 3, users: ['Srinivas Rao', 'Dr. Priya Patel', 'Rahul Verma'] }]
      },

      // GNN Design Channel
      {
        id: 'seed-4',
        channelId: 'gnn-design',
        senderId: 'c1',
        senderName: 'Ananya Sharma',
        senderRole: 'student',
        senderAvatarColor: 'bg-purple-600',
        text: 'Remember when configuring molecular structures in the GNN Sandbox that Carbon atoms have a valence of 4! Connecting them in rings without enough hydrogens will throw a valence check warning.',
        timestamp: new Date(Date.now() - 3600000 * 6).toISOString(),
        isPinned: true,
        attachment: {
          type: 'molecule',
          title: 'Caffeine Molecule Graph (GNN)',
          description: 'SMILES: CN1C=NC2=C1C(=O)N(C(=O)N2C)C - 2D Molecular Adjacency Model',
          data: 'C8H10N4O2'
        },
        reactions: [{ emoji: '🧠', count: 3, users: ['Rahul Verma', 'Srinivas Rao', 'Amit Das'] }]
      },
      {
        id: 'seed-5',
        channelId: 'gnn-design',
        senderId: 'c2',
        senderName: 'Rahul Verma',
        senderRole: 'student',
        senderAvatarColor: 'bg-amber-600',
        text: 'Aha! That explains why my heterocyclic benzene rings kept returning lower similarity. Super helpful diagram Ananya!',
        timestamp: new Date(Date.now() - 3600000 * 5).toISOString(),
        isPinned: false,
        reactions: [{ emoji: '👍', count: 2, users: ['Ananya Sharma', 'Srinivas Rao'] }]
      },

      // PK/PD Dosing Channel
      {
        id: 'seed-6',
        channelId: 'pkpd-simulation',
        senderId: 'c3',
        senderName: 'Dr. Priya Patel',
        senderRole: 'PhD',
        senderAvatarColor: 'bg-rose-600',
        text: 'Clinical tip: When Clearance rate (Cl) is high, the drug clears rapidly from the central compartment. To maintain a steady state Cp within the safe therapeutic window, you must either increase the dose amount (X0) or decrease the dosing interval (tau). Let me attach a dosing model curve for your reference.',
        timestamp: new Date(Date.now() - 3600000 * 8).toISOString(),
        isPinned: true,
        attachment: {
          type: 'chart',
          title: 'Steady State Dosing Concentration Curve',
          description: 'Half-life: 4.5h | Clearance: 0.38 L/h | High peak accumulation ratio',
          data: 'Cp vs Time Model'
        },
        reactions: [{ emoji: '🔬', count: 4, users: ['Ananya Sharma', 'Srinivas Rao', 'Rahul Verma', 'Amit Das'] }]
      },
      {
        id: 'seed-7',
        channelId: 'pkpd-simulation',
        senderId: 'c5',
        senderName: 'Srinivas Rao',
        senderRole: 'student',
        senderAvatarColor: 'bg-teal-600',
        text: 'Perfect explanation Dr. Priya! Decreasing tau to 4 hours kept my simulator line perfectly steady with zero toxic peaks.',
        timestamp: new Date(Date.now() - 3600000 * 7).toISOString(),
        isPinned: false,
        reactions: [{ emoji: '🔥', count: 2, users: ['Dr. Priya Patel', 'Ananya Sharma'] }]
      }
    ];
  };

  // Sync / Save messages handler (handles Firestore updates or local fallback)
  const saveMessages = async (updated: ChatMessage[], changedMessage?: ChatMessage, action?: 'delete' | 'update' | 'add') => {
    if (!db) {
      setMessages(updated);
      localStorage.setItem('mrips_community_chat_messages', JSON.stringify(updated));
      return;
    }

    try {
      if (changedMessage) {
        if (action === 'delete') {
          await deleteDoc(doc(db, 'chat_messages', changedMessage.id));
        } else if (action === 'update') {
          const { id, ...data } = changedMessage;
          await setDoc(doc(db, 'chat_messages', id), data);
        } else {
          const { id, ...data } = changedMessage;
          await setDoc(doc(db, 'chat_messages', id), data);
        }
      }
    } catch (error) {
      console.error("Error executing Firestore action:", error);
      setMessages(updated);
      localStorage.setItem('mrips_community_chat_messages', JSON.stringify(updated));
    }
  };

  // Scroll to bottom when messages load or change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, activeChannelId, typingUser]);

  // Trigger real-time call to server-side Gemini 3.5 with Search Grounding
  const triggerGeminiResponse = async (userText: string) => {
    setTypingUser("Gemini AI Tutor");

    try {
      // Collect the recent conversation history in this channel
      const channelMessages = messages.filter(msg => msg.channelId === 'gemini-tutor');
      const chatHistory = channelMessages.slice(-10).map(msg => ({
        role: msg.senderId === student.id ? "user" : "model",
        text: msg.text
      }));

      const res = await fetch("/api/gemini/grounding", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          message: userText,
          chatHistory: chatHistory
        })
      });

      if (!res.ok) {
        throw new Error("Failed to get response from Gemini API");
      }

      const data = await res.json();
      
      let sources: { title: string; url: string }[] = [];
      if (data.groundingMetadata && data.groundingMetadata.groundingChunks) {
        sources = data.groundingMetadata.groundingChunks
          .map((chunk: any) => {
            if (chunk.web) {
              return { title: chunk.web.title, url: chunk.web.uri };
            }
            return null;
          })
          .filter(Boolean);
      }

      const geminiMessage: ChatMessage = {
        id: `msg-gemini-${Date.now()}`,
        channelId: 'gemini-tutor',
        senderId: 'gemini-bot',
        senderName: 'Gemini AI Clinical Tutor',
        senderRole: 'Clinical Expert AI',
        senderAvatarColor: 'bg-indigo-600 border border-indigo-400',
        text: data.text,
        timestamp: new Date().toISOString(),
        isPinned: false,
        reactions: [],
        groundingSources: sources
      };

      if (db) {
        await setDoc(doc(db, 'chat_messages', geminiMessage.id), geminiMessage);
      } else {
        setMessages(prev => {
          const updated = [...prev, geminiMessage];
          localStorage.setItem('mrips_community_chat_messages', JSON.stringify(updated));
          return updated;
        });
      }
    } catch (err: any) {
      console.error("Gemini API call failed:", err);
      const errorMessage: ChatMessage = {
        id: `msg-gemini-err-${Date.now()}`,
        channelId: 'gemini-tutor',
        senderId: 'gemini-bot',
        senderName: 'Gemini AI Clinical Tutor',
        senderRole: 'Clinical Expert AI',
        senderAvatarColor: 'bg-red-600',
        text: `Error: ${err.message || "Failed to contact Gemini API. Please make sure the developer server is running and your GEMINI_API_KEY is configured."}`,
        timestamp: new Date().toISOString(),
        isPinned: false,
        reactions: []
      };
      
      if (db) {
        await setDoc(doc(db, 'chat_messages', errorMessage.id), errorMessage);
      } else {
        setMessages(prev => {
          const updated = [...prev, errorMessage];
          localStorage.setItem('mrips_community_chat_messages', JSON.stringify(updated));
          return updated;
        });
      }
    } finally {
      setTypingUser(null);
    }
  };

  // Handle send message
  const handleSendMessage = async () => {
    if (!messageText.trim() && !selectedAttachment) return;

    const newMessage: ChatMessage = {
      id: `msg-${Date.now()}`,
      channelId: activeChannelId,
      senderId: student.id,
      senderName: student.name,
      senderRole: student.role || 'student',
      senderAvatarColor: student.avatarUrl || 'bg-blue-600',
      text: messageText,
      timestamp: new Date().toISOString(),
      isPinned: false,
      reactions: []
    };

    if (selectedAttachment) {
      newMessage.attachment = selectedAttachment;
    }

    const sentText = messageText;

    if (db) {
      await saveMessages([], newMessage, 'add');
    } else {
      const updated = [...messages, newMessage];
      await saveMessages(updated);
    }
    
    // Clear input states
    setMessageText('');
    setSelectedAttachment(null);
    setShowEmojiPicker(false);
    setShowAttachmentSelector(false);

    // Trigger either Gemini or classmate response
    if (activeChannelId === 'gemini-tutor') {
      await triggerGeminiResponse(sentText);
    } else {
      triggerClassmateResponse(sentText, activeChannelId);
    }
  };

  // Trigger automated real-time reply from classmate to simulate active classroom
  const triggerClassmateResponse = (text: string, channelId: string) => {
    const cleanText = text.toLowerCase();
    let respondentName = 'Ananya Sharma';
    let respondentRole = 'student';
    let respondentColor = 'bg-purple-600';
    let replyText = "That's standard protocol! Let's continue testing these simulation parameters.";
    
    // Select classmate based on context and active channel
    if (cleanText.includes('gnn') || cleanText.includes('molecule') || cleanText.includes('compound') || cleanText.includes('structure') || channelId === 'gnn-design') {
      const match = cleanText.includes('valence') || cleanText.includes('carbon');
      if (match) {
        respondentName = 'Ananya Sharma';
        respondentRole = 'student';
        respondentColor = 'bg-purple-600';
        replyText = "Spot on! In GNN graph modelling, each molecule is represented as a set of node features and an adjacency matrix. Checking valence counts is crucial because GNN filters can interpret incorrect bonds as structural noise.";
      } else {
        respondentName = 'Rahul Verma';
        respondentRole = 'student';
        respondentColor = 'bg-amber-600';
        replyText = "Totally! When working in the GNN molecular graph sandbox, try utilizing the multi-layer kinase targeting template. The accuracy jumps significantly once the core sulfur bonds are stable.";
      }
    } else if (cleanText.includes('pk') || cleanText.includes('pd') || cleanText.includes('dose') || cleanText.includes('clearance') || cleanText.includes('half') || channelId === 'pkpd-simulation') {
      respondentName = 'Dr. Priya Patel';
      respondentRole = 'PhD';
      respondentColor = 'bg-rose-600';
      replyText = "Excellent inquiry. In pharmacokinetics, the drug accumulation index is defined as 1 / (1 - e^(-k * tau)). If your patient has high renal clearance, adjusting 'tau' (the dosing interval) prevents sub-therapeutic troughs. Try demonstrating this on the active graph plotting panel!";
    } else if (cleanText.includes('logic') || cleanText.includes('gate') || cleanText.includes('circuit') || cleanText.includes('and') || cleanText.includes('or')) {
      respondentName = 'Srinivas Rao';
      respondentRole = 'student';
      respondentColor = 'bg-teal-600';
      replyText = "Exactly! Remember that boolean logic gates in biochemistry represent molecular receptors toggling active cascades. NOR gates are particularly useful for filtering out dual-compound inhibitors.";
    } else if (cleanText.includes('quiz') || cleanText.includes('exam') || cleanText.includes('study') || channelId === 'quiz-prep') {
      respondentName = 'Amit Das';
      respondentRole = 'student';
      respondentColor = 'bg-blue-600';
      replyText = "For the ML Pharmacy quiz, focus heavily on the difference between supervised clustering models (used for initial screening) and deep learning graph layers. Let's study the sample questions listed in our assignments panel.";
    } else if (cleanText.includes('hi') || cleanText.includes('hello') || cleanText.includes('hey') || cleanText.includes('admin') || cleanText.includes('sandbox')) {
      respondentName = 'Rahul Verma';
      respondentRole = 'student';
      respondentColor = 'bg-amber-600';
      replyText = "Hey there! Glad to have you online in the study group. Are you currently testing some custom laboratory models in the Learning Sandbox?";
    } else {
      // General supportive academic comments
      const responses = [
        "That matches my lab results as well! It's great to see our computational parameters aligning perfectly.",
        "That's high-yield material! Let me add that specific data point directly to our collaborative note doc.",
        "Could you run a quick GNN graph prediction to verify that structural property? I can compare it on my end.",
        "Fascinating. The pharmacokinetics math is complex, but visualising it in real-time makes the concept click."
      ];
      const classmatesList = [
        { name: 'Ananya Sharma', role: 'student', color: 'bg-purple-600' },
        { name: 'Rahul Verma', role: 'student', color: 'bg-amber-600' },
        { name: 'Srinivas Rao', role: 'student', color: 'bg-teal-600' },
        { name: 'Amit Das', role: 'student', color: 'bg-blue-600' }
      ];
      const index = Math.floor(Math.random() * responses.length);
      const chosenClassmate = classmatesList[Math.floor(Math.random() * classmatesList.length)];
      respondentName = chosenClassmate.name;
      respondentRole = chosenClassmate.role;
      respondentColor = chosenClassmate.color;
      replyText = responses[index];
    }

    // Set typing indicator after 1 second
    setTimeout(() => {
      setTypingUser(respondentName);
      
      // Post reply after another 1.5 seconds
      setTimeout(async () => {
        const autoMessage: ChatMessage = {
          id: `msg-auto-${Date.now()}`,
          channelId: channelId,
          senderId: `c-${respondentName.replace(/\s+/g, '-').toLowerCase()}`,
          senderName: respondentName,
          senderRole: respondentRole,
          senderAvatarColor: respondentColor,
          text: replyText,
          timestamp: new Date().toISOString(),
          isPinned: false,
          reactions: []
        };
        
        if (db) {
          await saveMessages([], autoMessage, 'add');
        } else {
          setMessages(prev => {
            const updated = [...prev, autoMessage];
            localStorage.setItem('mrips_community_chat_messages', JSON.stringify(updated));
            return updated;
          });
        }
        setTypingUser(null);
      }, 1500);

    }, 1000);
  };

  // Toggle reaction on message
  const handleToggleReaction = async (messageId: string, emoji: string) => {
    let changedMsg: ChatMessage | undefined;
    const updated = messages.map(msg => {
      if (msg.id !== messageId) return msg;

      const existingReactIdx = msg.reactions.findIndex(r => r.emoji === emoji);
      const userName = student.name;
      let newReactions = [...msg.reactions];

      if (existingReactIdx > -1) {
        const react = msg.reactions[existingReactIdx];
        const userHasReacted = react.users.includes(userName);
        
        let newUsers = [...react.users];
        let newCount = react.count;

        if (userHasReacted) {
          newUsers = newUsers.filter(u => u !== userName);
          newCount -= 1;
        } else {
          newUsers.push(userName);
          newCount += 1;
        }

        if (newCount === 0) {
          newReactions.splice(existingReactIdx, 1);
        } else {
          newReactions[existingReactIdx] = { ...react, count: newCount, users: newUsers };
        }
      } else {
        newReactions.push({ emoji, count: 1, users: [userName] });
      }

      changedMsg = { ...msg, reactions: newReactions };
      return changedMsg;
    });

    await saveMessages(updated, changedMsg, 'update');
    setShowEmojiPicker(false);
  };

  // Pin/Unpin message (Admin / Owner only)
  const handleTogglePin = async (messageId: string) => {
    if (student.role !== 'owner' && student.role !== 'admin') return;

    let changedMsg: ChatMessage | undefined;
    const updated = messages.map(msg => {
      if (msg.id === messageId) {
        changedMsg = { ...msg, isPinned: !msg.isPinned };
        return changedMsg;
      }
      return msg;
    });

    await saveMessages(updated, changedMsg, 'update');
  };

  // Delete message (Admin / Owner only)
  const handleDeleteMessage = async (messageId: string) => {
    if (student.role !== 'owner' && student.role !== 'admin') return;
    
    if (confirm('Are you sure you want to delete this community chat message?')) {
      const changedMsg = messages.find(msg => msg.id === messageId);
      const updated = messages.filter(msg => msg.id !== messageId);
      await saveMessages(updated, changedMsg, 'delete');
    }
  };

  // Filter messages based on active channel and search query
  const filteredMessages = messages.filter(msg => {
    const inChannel = msg.channelId === activeChannelId;
    if (!inChannel) return false;

    if (searchQuery.trim() !== '') {
      return (
        msg.text.toLowerCase().includes(searchQuery.toLowerCase()) ||
        msg.senderName.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    return true;
  });

  // Get active channel info
  const activeChannel = channels.find(c => c.id === activeChannelId) || channels[0];
  const pinnedMessages = filteredMessages.filter(msg => msg.isPinned);

  return (
    <div className={`grid grid-cols-1 lg:grid-cols-4 gap-6 rounded-3xl overflow-hidden border ${
      isDark 
        ? 'bg-slate-950 border-slate-900 text-slate-100' 
        : 'bg-white border-slate-200 text-slate-800'
    }`}>
      {/* LEFT COLUMN: Channels & Status List */}
      <div className={`lg:col-span-1 border-r flex flex-col h-[700px] ${
        isDark ? 'bg-slate-900/30 border-slate-900' : 'bg-slate-50/50 border-slate-200'
      }`}>
        {/* Chat Rooms Header */}
        <div className="p-4.5 border-b flex items-center justify-between border-slate-900/10 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <div className={`p-2 rounded-xl ${isDark ? 'bg-blue-500/15 text-blue-400' : 'bg-blue-50 text-blue-700'}`}>
              <Users className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="text-sm font-black uppercase tracking-wider">CODEX Campus</h2>
              <span className={`text-[10px] font-medium block ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                Study & Research Chat
              </span>
            </div>
          </div>
        </div>

        {/* Channel Selection Area */}
        <div className="p-3.5 space-y-2 flex-grow overflow-y-auto">
          <span className="text-[9px] font-black uppercase tracking-widest text-slate-500 block px-2.5 mb-1">
            Academic Channels
          </span>
          <div className="space-y-1">
            {channels.map((channel) => {
              const isActive = channel.id === activeChannelId;
              return (
                <button
                  key={channel.id}
                  onClick={() => {
                    setActiveChannelId(channel.id);
                    setSearchQuery('');
                  }}
                  className={`w-full p-2.5 rounded-xl text-left text-xs font-bold transition flex items-center justify-between group cursor-pointer ${
                    isActive
                      ? (isDark ? 'bg-blue-500/10 text-blue-400 border border-blue-500/15' : 'bg-blue-50 text-blue-800 border border-blue-100')
                      : (isDark ? 'text-slate-400 hover:bg-slate-900/80 hover:text-white border border-transparent' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-transparent')
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className={isActive ? 'text-blue-400' : 'text-slate-500 group-hover:text-slate-300'}>
                      {channel.icon}
                    </span>
                    <span>#{channel.name}</span>
                  </div>
                  <ChevronRight className={`h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity ${isActive ? 'text-blue-400' : 'text-slate-500'}`} />
                </button>
              );
            })}
          </div>

          {/* Online Members Sidebar Widget */}
          <div className="pt-6 space-y-2">
            <span className="text-[9px] font-black uppercase tracking-widest text-slate-500 block px-2.5 mb-1.5 flex items-center justify-between">
              <span>Online Students ({onlineStatuses.filter(o => o.status === 'online').length})</span>
              <span className="h-1.5 w-1.5 rounded-full bg-blue-500 animate-pulse" />
            </span>
            <div className="space-y-1.5">
              {/* Logged in student avatar first */}
              <div 
                onClick={() => setMessageText(prev => prev + `@${student.name} `)}
                className={`p-2 rounded-xl text-left text-xs transition flex items-start gap-2.5 cursor-pointer ${
                  isDark ? 'hover:bg-slate-900/40' : 'hover:bg-slate-100'
                }`}
              >
                <div className="relative shrink-0 mt-0.5">
                  <div className={`w-7 h-7 rounded-full ${student.avatarUrl || 'bg-blue-600'} flex items-center justify-center font-black text-white text-[10px]`}>
                    {student.name.charAt(0)}
                  </div>
                  <span className="absolute bottom-0 right-0 w-2 h-2 rounded-full border border-slate-950 bg-blue-500" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className={`font-black text-xs leading-none ${isDark ? 'text-white' : 'text-slate-800'}`}>
                      {student.name} (You)
                    </span>
                    {(student.role === 'owner' || student.role === 'admin') && (
                      <Crown className="h-3 w-3 text-purple-400 shrink-0" />
                    )}
                  </div>
                  <span className="text-[9px] text-slate-500 block mt-0.5 truncate max-w-[120px]">
                    {student.role ? student.role.toUpperCase() : 'STUDENT'} MODE
                  </span>
                </div>
              </div>

              {/* Classmates list */}
              {onlineStatuses.map((classmate) => (
                <div 
                  key={classmate.id}
                  onClick={() => setMessageText(prev => prev + `@${classmate.name} `)}
                  className={`p-2 rounded-xl text-left text-xs transition flex items-start gap-2.5 cursor-pointer ${
                    isDark ? 'hover:bg-slate-900/40' : 'hover:bg-slate-100'
                  }`}
                  title="Click to mention in chat input"
                >
                  <div className="relative shrink-0 mt-0.5">
                    <div className={`w-7 h-7 rounded-full ${classmate.avatarColor} flex items-center justify-center font-black text-white text-[10px]`}>
                      {classmate.name.charAt(0)}
                    </div>
                    <span className={`absolute bottom-0 right-0 w-2 h-2 rounded-full border border-slate-950 ${
                      classmate.status === 'online' ? 'bg-blue-500' : 'bg-amber-500'
                    }`} />
                  </div>
                  <div className="min-w-0">
                    <span className={`font-extrabold text-xs leading-none block ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
                      {classmate.name}
                    </span>
                    <span className="text-[9px] text-slate-500 block mt-0.5 truncate max-w-[140px]">
                      {classmate.activity}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* MIDDLE & RIGHT COLUMN: ACTIVE CHAT SCREEN */}
      <div className="lg:col-span-3 flex flex-col h-[700px] relative">
        {/* Chat Section Header */}
        <div className={`p-4.5 border-b flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 ${
          isDark ? 'border-slate-900' : 'border-slate-200'
        }`}>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-black text-blue-400">#{activeChannel.name}</h3>
              <span className={`px-2 py-0.5 text-[9px] font-mono rounded ${
                isDark ? 'bg-slate-900 text-slate-400' : 'bg-slate-100 text-slate-600'
              }`}>
                {filteredMessages.length} messages
              </span>
            </div>
            <p className="text-[10px] text-slate-500 mt-1 max-w-xl text-left">
              {activeChannel.description}
            </p>
          </div>

          {/* Search bar inside header */}
          <div className="relative w-full sm:w-auto shrink-0">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500" />
            <input 
              type="text"
              placeholder="Search active channel..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`w-full sm:w-56 pl-9 pr-4 py-2 text-xs rounded-xl border focus:outline-none focus:ring-1 transition-all ${
                isDark 
                  ? 'bg-slate-950 border-slate-900 text-slate-200 focus:border-blue-500/50 focus:ring-blue-500/20' 
                  : 'bg-slate-50 border-slate-200 text-slate-800 focus:border-blue-500 focus:ring-blue-500/20'
              }`}
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-2 text-slate-400 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Pinned Messages Banner */}
        {pinnedMessages.length > 0 && (
          <div className={`px-4.5 py-2 border-b flex items-center justify-between text-left text-xs ${
            isDark ? 'bg-purple-950/10 border-purple-900/30 text-purple-300' : 'bg-purple-50 border-purple-100 text-purple-800'
          }`}>
            <div className="flex items-center gap-2 truncate">
              <Pin className="h-3.5 w-3.5 text-purple-400 shrink-0 rotate-45" />
              <span className="font-bold shrink-0">PINNED MESSAGE:</span>
              <span className="truncate text-[11px] text-slate-400">
                "{pinnedMessages[pinnedMessages.length - 1].text}"
              </span>
            </div>
            <button 
              onClick={() => {
                const element = document.getElementById(pinnedMessages[pinnedMessages.length - 1].id);
                element?.scrollIntoView({ behavior: 'smooth', block: 'center' });
              }}
              className="text-[10px] text-purple-400 hover:underline font-bold shrink-0 cursor-pointer pl-3"
            >
              Jump to Pin
            </button>
          </div>
        )}

        {/* Search filter banner */}
        {searchQuery && (
          <div className="bg-blue-500/10 border-b border-blue-500/20 px-4 py-2 text-xs text-blue-400 text-left flex items-center justify-between">
            <span>Showing results matching: <strong>"{searchQuery}"</strong></span>
            <button onClick={() => setSearchQuery('')} className="hover:underline font-bold cursor-pointer">Clear Search</button>
          </div>
        )}

        {/* MESSAGE LIST SCROLL CONTAINER */}
        <div className={`flex-grow overflow-y-auto p-4.5 space-y-4 ${
          isDark ? 'bg-slate-950/60' : 'bg-slate-50/20'
        }`}>
          {filteredMessages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center py-20 text-center">
              <div className={`h-12 w-12 rounded-2xl flex items-center justify-center border mb-4 ${
                isDark ? 'bg-slate-900 border-slate-800 text-slate-500' : 'bg-slate-100 border-slate-200 text-slate-400'
              }`}>
                <MessageSquare className="h-6 w-6" />
              </div>
              <h4 className="text-sm font-black text-slate-400">No Messages Found</h4>
              <p className="text-[11px] text-slate-500 mt-1 max-w-xs leading-relaxed">
                {searchQuery 
                  ? "Adjust your search terms or search a different phrase." 
                  : "Start the scholarly conversation by posting a message in this study channel!"}
              </p>
            </div>
          ) : (
            <div className="space-y-4 text-left">
              {filteredMessages.map((msg) => {
                const isMyMessage = msg.senderId === student.id;
                const formattedTime = new Date(msg.timestamp).toLocaleTimeString(undefined, {
                  hour: '2-digit',
                  minute: '2-digit'
                });

                return (
                  <div 
                    key={msg.id} 
                    id={msg.id}
                    className={`flex items-start gap-3 p-3 rounded-2xl border transition group relative ${
                      isMyMessage 
                        ? (isDark ? 'bg-slate-900/40 border-slate-850' : 'bg-slate-50 border-slate-150')
                        : 'border-transparent'
                    }`}
                  >
                    {/* User profile avatar icon */}
                    <div className={`w-8 h-8 rounded-xl shrink-0 ${msg.senderAvatarColor || 'bg-slate-600'} flex items-center justify-center font-black text-white text-xs`}>
                      {msg.senderName.charAt(0)}
                    </div>

                    <div className="flex-grow space-y-1 min-w-0">
                      {/* Name, Badge, Timestamp */}
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <span className={`text-xs font-black ${isDark ? 'text-white' : 'text-slate-900'}`}>
                          {msg.senderName}
                        </span>
                        
                        {/* Specialized Role labels */}
                        {msg.senderRole === 'owner' && (
                          <span className="px-1.5 py-0.5 text-[8px] bg-purple-500/15 text-purple-400 border border-purple-500/20 rounded font-black flex items-center gap-1">
                            👑 OWNER
                          </span>
                        )}
                        {msg.senderRole === 'admin' && (
                          <span className="px-1.5 py-0.5 text-[8px] bg-amber-500/15 text-amber-400 border border-amber-500/20 rounded font-black flex items-center gap-1">
                            🛡️ ADMIN
                          </span>
                        )}
                        {msg.senderRole === 'PhD' && (
                          <span className="px-1.5 py-0.5 text-[8px] bg-rose-500/15 text-rose-400 border border-rose-500/20 rounded font-black">
                            🔬 PhD Scholar
                          </span>
                        )}
                        {msg.senderRole === 'moderator' && (
                          <span className="px-1.5 py-0.5 text-[8px] bg-sky-500/15 text-sky-400 border border-sky-500/20 rounded font-black">
                            🔍 MOD
                          </span>
                        )}

                        <span className="text-[10px] text-slate-500 flex items-center gap-1 font-mono">
                          <Clock className="h-3 w-3" />
                          {formattedTime}
                        </span>

                        {msg.isPinned && (
                          <span className="px-1 py-0.5 text-[8px] bg-purple-950/40 text-purple-300 border border-purple-800/30 rounded font-bold flex items-center gap-1 ml-auto">
                            <Pin className="h-2.5 w-2.5 rotate-45" /> Pinned
                          </span>
                        )}
                      </div>

                      {/* Message Content Text */}
                      <p className={`text-xs leading-relaxed whitespace-pre-wrap ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
                        {msg.text}
                      </p>

                      {/* Attachment Preview rendering */}
                      {msg.attachment && (
                        <div className={`mt-2 p-3 rounded-xl border max-w-md ${
                          isDark ? 'bg-slate-950/80 border-slate-850' : 'bg-slate-50 border-slate-150'
                        }`}>
                          <div className="flex items-start gap-2.5">
                            <div className={`p-2 rounded-lg ${
                              msg.attachment.type === 'molecule' ? 'bg-blue-500/10 text-blue-400' :
                              msg.attachment.type === 'chart' ? 'bg-blue-500/10 text-blue-400' : 'bg-purple-500/10 text-purple-400'
                            }`}>
                              {msg.attachment.type === 'molecule' && <Brain className="h-4 w-4" />}
                              {msg.attachment.type === 'chart' && <Activity className="h-4 w-4" />}
                              {msg.attachment.type === 'code' && <Sparkles className="h-4 w-4" />}
                            </div>
                            <div className="text-left space-y-1">
                              <h5 className={`text-xs font-black ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
                                {msg.attachment.title}
                              </h5>
                              <p className="text-[10px] text-slate-500 leading-normal">
                                {msg.attachment.description}
                              </p>
                              <div className="p-1.5 bg-slate-900/60 rounded font-mono text-[9px] text-slate-400 select-all border border-slate-850 mt-1">
                                {msg.attachment.data}
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Grounding Sources / Search Citations */}
                      {msg.groundingSources && msg.groundingSources.length > 0 && (
                        <div className="mt-2.5 space-y-1.5 text-left">
                          <span className="text-[10px] font-bold text-slate-500 flex items-center gap-1.5 uppercase tracking-wider">
                            <Search className="h-3 w-3 text-blue-500 animate-pulse" /> Grounded Search Citations
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {msg.groundingSources.map((src, idx) => (
                              <a
                                key={idx}
                                href={src.url}
                                target="_blank"
                                rel="noreferrer"
                                className={`inline-flex items-center gap-1 px-2.5 py-1 text-[10px] rounded-lg border font-medium hover:scale-[1.02] transition-all cursor-pointer ${
                                  isDark 
                                    ? 'bg-slate-900/60 border-slate-800 text-slate-300 hover:text-white hover:border-blue-500/30' 
                                    : 'bg-slate-100 border-slate-200 text-slate-600 hover:text-blue-700 hover:border-blue-300'
                                }`}
                              >
                                <span className="truncate max-w-[150px]">{src.title}</span>
                                <ChevronRight className="h-2.5 w-2.5 opacity-60" />
                              </a>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Reactions Container */}
                      {msg.reactions && msg.reactions.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-2">
                          {msg.reactions.map((react, i) => {
                            const userHasReacted = react.users.includes(student.name);
                            return (
                              <button
                                key={i}
                                onClick={() => handleToggleReaction(msg.id, react.emoji)}
                                title={`Reacted by: ${react.users.join(', ')}`}
                                className={`px-2 py-1 rounded-lg text-xs border flex items-center gap-1.5 transition cursor-pointer ${
                                  userHasReacted
                                    ? 'bg-blue-500/10 border-blue-500/30 text-blue-400'
                                    : (isDark ? 'bg-slate-900 border-slate-850 hover:bg-slate-850 text-slate-400' : 'bg-slate-50 border-slate-200 hover:bg-slate-100 text-slate-600')
                                }`}
                              >
                                <span>{react.emoji}</span>
                                <span className="text-[9px] font-black">{react.count}</span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* Hover actions panel for pinned/deletion/quick emojis */}
                    <div className={`absolute right-3 top-3 border rounded-xl shadow-xl flex items-center gap-0.5 p-1 opacity-0 group-hover:opacity-100 transition-opacity z-10 ${
                      isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
                    }`}>
                      {/* Common reaction emojis */}
                      {['👍', '❤️', '🔬', '🧠'].map((em) => (
                        <button
                          key={em}
                          onClick={() => handleToggleReaction(msg.id, em)}
                          className={`p-1 text-xs rounded hover:scale-125 transition-transform duration-100 cursor-pointer`}
                        >
                          {em}
                        </button>
                      ))}

                      {/* Pin/Unpin (Owner/Admin only) */}
                      {(student.role === 'owner' || student.role === 'admin') && (
                        <button
                          onClick={() => handleTogglePin(msg.id)}
                          title={msg.isPinned ? 'Unpin message' : 'Pin message'}
                          className={`p-1.5 rounded hover:bg-slate-800/80 transition-colors cursor-pointer ${
                            msg.isPinned ? 'text-purple-400' : 'text-slate-500 hover:text-slate-300'
                          }`}
                        >
                          <Pin className="h-3 w-3 rotate-45" />
                        </button>
                      )}

                      {/* Delete (Owner/Admin only) */}
                      {(student.role === 'owner' || student.role === 'admin') && (
                        <button
                          onClick={() => handleDeleteMessage(msg.id)}
                          title="Delete message"
                          className="p-1.5 rounded text-rose-500 hover:bg-rose-500/15 hover:text-rose-400 transition-colors cursor-pointer"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Typing Indicator rendering */}
          {typingUser && (
            <div className="flex items-center gap-2 p-3 text-left">
              <div className="flex space-x-1">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
              <span className="text-[10px] text-slate-500 font-mono font-bold">
                {typingUser} is composing a message...
              </span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* BOTTOM CHAT INPUT CONTAINER */}
        <div className={`p-4 border-t ${isDark ? 'bg-slate-950 border-slate-900' : 'bg-white border-slate-200'}`}>
          {/* Selected attachment preview banner */}
          {selectedAttachment && (
            <div className={`mb-3 p-2 rounded-xl border flex items-center justify-between text-left text-xs ${
              isDark ? 'bg-slate-900 border-slate-800' : 'bg-slate-50 border-slate-150'
            }`}>
              <div className="flex items-center gap-2">
                <Paperclip className="h-3.5 w-3.5 text-blue-400" />
                <span className="font-extrabold text-[11px] text-slate-300">
                  Attached: {selectedAttachment.title}
                </span>
              </div>
              <button 
                onClick={() => setSelectedAttachment(null)}
                className="text-slate-500 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          <div className="flex items-end gap-2.5 relative">
            {/* Attachment Button */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setShowAttachmentSelector(!showAttachmentSelector);
                  setShowEmojiPicker(false);
                }}
                title="Attach chemistry module graph / report"
                className={`p-3 rounded-xl border transition cursor-pointer flex items-center justify-center ${
                  showAttachmentSelector
                    ? 'bg-blue-500/10 border-blue-500/30 text-blue-400'
                    : (isDark ? 'bg-slate-900/50 border-slate-800 hover:bg-slate-900 text-slate-400' : 'bg-slate-50 border-slate-200 hover:bg-slate-100 text-slate-600')
                }`}
              >
                <Paperclip className="h-4 w-4" />
              </button>

              {/* Attachment selector dropdown */}
              <AnimatePresence>
                {showAttachmentSelector && (
                  <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 15 }}
                    className={`absolute bottom-14 left-0 w-80 p-3 rounded-2xl border shadow-2xl z-20 text-left ${
                      isDark ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-850/10 dark:border-slate-850">
                      <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                        Select Research Attachment
                      </span>
                      <button onClick={() => setShowAttachmentSelector(false)}>
                        <X className="h-3.5 w-3.5 text-slate-400" />
                      </button>
                    </div>
                    <div className="space-y-1.5">
                      {PRESET_ATTACHMENTS.map((item, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            setSelectedAttachment(item);
                            setShowAttachmentSelector(false);
                          }}
                          className={`w-full p-2 rounded-xl text-left text-xs transition flex flex-col gap-1 cursor-pointer ${
                            isDark ? 'hover:bg-slate-850 bg-slate-950/40' : 'hover:bg-slate-100 bg-slate-50'
                          }`}
                        >
                          <div className="font-extrabold text-blue-400 flex items-center gap-1.5">
                            {item.type === 'molecule' && <Brain className="h-3.5 w-3.5" />}
                            {item.type === 'chart' && <Activity className="h-3.5 w-3.5" />}
                            {item.type === 'code' && <Sparkles className="h-3.5 w-3.5" />}
                            {item.title}
                          </div>
                          <span className="text-[9px] text-slate-500 truncate max-w-[240px]">
                            {item.description}
                          </span>
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Main input textbox */}
            <div className="flex-grow relative">
              <input
                type="text"
                placeholder={`Message #${activeChannel.name}... (Press Enter to Send)`}
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleSendMessage();
                  }
                }}
                className={`w-full pl-4.5 pr-12 py-3 text-xs rounded-xl border focus:outline-none focus:ring-1 transition-all ${
                  isDark 
                    ? 'bg-slate-900 border-slate-800 text-slate-200 focus:border-blue-500/50 focus:ring-blue-500/20' 
                    : 'bg-slate-50 border-slate-200 text-slate-800 focus:border-blue-500 focus:ring-blue-500/20'
                }`}
              />

              {/* Emoji Trigger Button inside input */}
              <button
                type="button"
                onClick={() => {
                  setShowEmojiPicker(!showEmojiPicker);
                  setShowAttachmentSelector(false);
                }}
                className="absolute right-3.5 top-2.5 text-slate-500 hover:text-slate-300 cursor-pointer"
              >
                <Smile className="h-5 w-5" />
              </button>

              {/* Emoji Picker dropdown */}
              <AnimatePresence>
                {showEmojiPicker && (
                  <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 15 }}
                    className={`absolute bottom-14 right-0 p-2.5 rounded-2xl border shadow-2xl z-20 flex gap-1.5 ${
                      isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
                    }`}
                  >
                    {EMOJI_OPTIONS.map((emoji) => (
                      <button
                        key={emoji}
                        type="button"
                        onClick={() => setMessageText(prev => prev + emoji)}
                        className="text-lg hover:scale-125 transition-transform duration-100 cursor-pointer p-1"
                      >
                        {emoji}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Send Button */}
            <button
              type="button"
              onClick={handleSendMessage}
              disabled={!messageText.trim() && !selectedAttachment}
              className={`p-3 rounded-xl font-bold text-slate-950 transition flex items-center justify-center cursor-pointer shrink-0 ${
                (messageText.trim() || selectedAttachment)
                  ? 'bg-blue-500 hover:bg-blue-400 text-slate-950'
                  : 'bg-slate-800/40 text-slate-600 border border-slate-850/20'
              }`}
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
