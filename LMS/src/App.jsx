import React, { useState, useEffect } from 'react';
import { BookOpen, Lock, LogOut, Upload, Plus, Trash2, Play, Pause, Volume2 } from 'lucide-react';

// Mock Supabase - Replace with actual Supabase client
const mockSupabase = {
  auth: {
    currentUser: null,
    signIn: async (email, password) => {
      // Mock authentication
      if (email === 'admin@nursing.edu' && password === 'admin123') {
        mockSupabase.auth.currentUser = { email, role: 'admin' };
        return { user: mockSupabase.auth.currentUser, error: null };
      } else if (email === 'student@nursing.edu' && password === 'student123') {
        mockSupabase.auth.currentUser = { email, role: 'student' };
        return { user: mockSupabase.auth.currentUser, error: null };
      }
      return { user: null, error: { message: 'Invalid credentials' } };
    },
    signOut: async () => {
      mockSupabase.auth.currentUser = null;
      return { error: null };
    }
  },
  lessons: [
    {
      id: '1',
      title: 'Fundamentals of Patient Care',
      subject: 'Nursing Fundamentals',
      order_no: 1,
      notes_html: '<h3>Introduction to Patient Care</h3><p>Patient care is the foundation of nursing practice. It encompasses physical, emotional, and psychological support.</p><h4>Key Principles:</h4><ul><li>Maintain patient dignity and privacy</li><li>Ensure safety at all times</li><li>Practice effective communication</li><li>Document all interventions</li></ul>',
      audio_url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3'
    },
    {
      id: '2',
      title: 'Vital Signs Monitoring',
      subject: 'Nursing Fundamentals',
      order_no: 2,
      notes_html: '<h3>Vital Signs Overview</h3><p>Regular monitoring of vital signs is crucial for patient assessment.</p><h4>The Four Primary Vital Signs:</h4><ol><li><strong>Temperature:</strong> Normal range 36.1-37.2°C (97-99°F)</li><li><strong>Pulse:</strong> Normal range 60-100 bpm</li><li><strong>Respiration:</strong> Normal range 12-20 breaths/min</li><li><strong>Blood Pressure:</strong> Normal range 120/80 mmHg</li></ol>',
      audio_url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3'
    },
    {
      id: '3',
      title: 'Medication Administration',
      subject: 'Pharmacology',
      order_no: 1,
      notes_html: '<h3>Safe Medication Administration</h3><p>The five rights of medication administration must always be followed.</p><h4>The Five Rights:</h4><ul><li>Right Patient</li><li>Right Medication</li><li>Right Dose</li><li>Right Route</li><li>Right Time</li></ul><p><strong>Important:</strong> Always verify patient identification and check for allergies before administration.</p>',
      audio_url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3'
    }
  ]
};

const App = () => {
  const [user, setUser] = useState(null);
  const [currentPage, setCurrentPage] = useState('login');
  const [lessons, setLessons] = useState([]);
  const [selectedLesson, setSelectedLesson] = useState(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioRef, setAudioRef] = useState(null);

  // New lesson form state
  const [newLesson, setNewLesson] = useState({
    title: '',
    subject: '',
    order_no: '',
    notes_html: '',
    audio_url: ''
  });

  useEffect(() => {
    if (user) {
      setLessons(mockSupabase.lessons);
    }
  }, [user]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    
    const { user: loggedUser, error: loginError } = await mockSupabase.auth.signIn(email, password);
    
    if (loginError) {
      setError(loginError.message);
    } else {
      setUser(loggedUser);
      setCurrentPage('lessons');
    }
  };

  const handleLogout = async () => {
    await mockSupabase.auth.signOut();
    setUser(null);
    setCurrentPage('login');
    setEmail('');
    setPassword('');
    setSelectedLesson(null);
  };

  const handleLessonClick = (lesson) => {
    setSelectedLesson(lesson);
    setCurrentPage('lesson-detail');
    setIsPlaying(false);
  };

  const handleAudioToggle = () => {
    if (audioRef) {
      if (isPlaying) {
        audioRef.pause();
      } else {
        audioRef.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleAddLesson = () => {
    if (newLesson.title && newLesson.subject && newLesson.notes_html) {
      const lesson = {
        id: Date.now().toString(),
        ...newLesson,
        order_no: parseInt(newLesson.order_no) || lessons.length + 1
      };
      mockSupabase.lessons.push(lesson);
      setLessons([...mockSupabase.lessons]);
      setNewLesson({ title: '', subject: '', order_no: '', notes_html: '', audio_url: '' });
      setCurrentPage('lessons');
    }
  };

  const handleDeleteLesson = (lessonId) => {
    mockSupabase.lessons = mockSupabase.lessons.filter(l => l.id !== lessonId);
    setLessons([...mockSupabase.lessons]);
  };

  // Group lessons by subject
  const groupedLessons = lessons.reduce((acc, lesson) => {
    if (!acc[lesson.subject]) {
      acc[lesson.subject] = [];
    }
    acc[lesson.subject].push(lesson);
    return acc;
  }, {});

  // Sort lessons within each subject by order_no
  Object.keys(groupedLessons).forEach(subject => {
    groupedLessons[subject].sort((a, b) => a.order_no - b.order_no);
  });

  // Login Page
  if (currentPage === 'login') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8">
          <div className="flex justify-center mb-6">
            <div className="bg-indigo-100 p-4 rounded-full">
              <BookOpen className="w-12 h-12 text-indigo-600" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-center text-gray-800 mb-2">Study Portal</h1>
          
          <div className="space-y-6">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                {error}
              </div>
            )}
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="Enter your email"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleLogin(e)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="Enter your password"
              />
            </div>
            
            <button
              onClick={handleLogin}
              className="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2"
            >
              <Lock className="w-5 h-5" />
              Sign In
            </button>
          </div>
          
          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <p className="text-xs text-gray-600 text-center mb-2">Demo Credentials:</p>
            <p className="text-xs text-gray-500">Admin: admin@nursing.edu / admin123</p>
            <p className="text-xs text-gray-500">Student: student@nursing.edu / student123</p>
          </div>
        </div>
      </div>
    );
  }

  // Admin Add Lesson Page
  if (currentPage === 'add-lesson' && user?.role === 'admin') {
    return (
      <div className="min-h-screen bg-gray-50">
        <header className="bg-indigo-600 text-white p-4 shadow-lg">
          <div className="max-w-6xl mx-auto flex justify-between items-center">
            <h1 className="text-2xl font-bold">Add New Lesson</h1>
            <button
              onClick={() => setCurrentPage('lessons')}
              className="flex items-center gap-2 bg-indigo-700 hover:bg-indigo-800 px-4 py-2 rounded-lg transition-colors"
            >
              Cancel
            </button>
          </div>
        </header>
        
        <div className="max-w-4xl mx-auto p-4 mt-6">
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Lesson Title</label>
                <input
                  type="text"
                  value={newLesson.title}
                  onChange={(e) => setNewLesson({...newLesson, title: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  placeholder="e.g., Introduction to Pharmacology"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Subject</label>
                <input
                  type="text"
                  value={newLesson.subject}
                  onChange={(e) => setNewLesson({...newLesson, subject: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  placeholder="e.g., Pharmacology"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Order Number</label>
                <input
                  type="number"
                  value={newLesson.order_no}
                  onChange={(e) => setNewLesson({...newLesson, order_no: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  placeholder="e.g., 1"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Notes (HTML)</label>
                <textarea
                  value={newLesson.notes_html}
                  onChange={(e) => setNewLesson({...newLesson, notes_html: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 h-48 font-mono text-sm"
                  placeholder="Enter HTML content for notes..."
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Audio URL (Optional)</label>
                <input
                  type="url"
                  value={newLesson.audio_url}
                  onChange={(e) => setNewLesson({...newLesson, audio_url: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  placeholder="https://example.com/audio.mp3"
                />
              </div>
              
              <button
                onClick={handleAddLesson}
                className="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2"
              >
                <Plus className="w-5 h-5" />
                Add Lesson
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Lesson List Page
  if (currentPage === 'lessons') {
    return (
      <div className="min-h-screen bg-gray-50">
        <header className="bg-indigo-600 text-white p-4 shadow-lg">
          <div className="max-w-6xl mx-auto flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold">Nursing Study Portal</h1>
              <p className="text-indigo-100 text-sm">{user?.email} ({user?.role})</p>
            </div>
            <div className="flex gap-2">
              {user?.role === 'admin' && (
                <button
                  onClick={() => setCurrentPage('add-lesson')}
                  className="flex items-center gap-2 bg-green-500 hover:bg-green-600 px-4 py-2 rounded-lg transition-colors"
                >
                  <Plus className="w-5 h-5" />
                  Add Lesson
                </button>
              )}
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 bg-indigo-700 hover:bg-indigo-800 px-4 py-2 rounded-lg transition-colors"
              >
                <LogOut className="w-5 h-5" />
                Logout
              </button>
            </div>
          </div>
        </header>
        
        <div className="max-w-6xl mx-auto p-4 mt-6">
          <h2 className="text-3xl font-bold text-gray-800 mb-6">Your Lessons</h2>
          
          {Object.keys(groupedLessons).length === 0 ? (
            <div className="bg-white rounded-xl shadow-md p-8 text-center">
              <BookOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No lessons available yet.</p>
            </div>
          ) : (
            Object.keys(groupedLessons).map((subject) => (
              <div key={subject} className="mb-8">
                <h3 className="text-xl font-semibold text-indigo-700 mb-4 flex items-center gap-2">
                  <BookOpen className="w-6 h-6" />
                  {subject}
                </h3>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {groupedLessons[subject].map((lesson) => (
                    <div
                      key={lesson.id}
                      className="bg-white rounded-xl shadow-md hover:shadow-xl transition-shadow p-6 cursor-pointer border-2 border-transparent hover:border-indigo-300"
                      onClick={() => handleLessonClick(lesson)}
                    >
                      <div className="flex justify-between items-start mb-3">
                        <span className="bg-indigo-100 text-indigo-700 text-xs font-semibold px-3 py-1 rounded-full">
                          Lesson {lesson.order_no}
                        </span>
                        {user?.role === 'admin' && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteLesson(lesson.id);
                            }}
                            className="text-red-500 hover:text-red-700"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                      <h4 className="text-lg font-semibold text-gray-800 mb-2">{lesson.title}</h4>
                      <div className="flex items-center gap-2 text-sm text-gray-500">
                        {lesson.audio_url && (
                          <div className="flex items-center gap-1">
                            <Volume2 className="w-4 h-4" />
                            <span>Audio Available</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    );
  }

  // Lesson Detail Page
  if (currentPage === 'lesson-detail' && selectedLesson) {
    return (
      <div className="min-h-screen bg-gray-50">
        <header className="bg-indigo-600 text-white p-4 shadow-lg">
          <div className="max-w-6xl mx-auto flex justify-between items-center">
            <div>
              <button
                onClick={() => {
                  setCurrentPage('lessons');
                  setSelectedLesson(null);
                  if (audioRef) audioRef.pause();
                }}
                className="text-indigo-100 hover:text-white mb-2 flex items-center gap-1 text-sm"
              >
                ← Back to Lessons
              </button>
              <h1 className="text-2xl font-bold">{selectedLesson.title}</h1>
              <p className="text-indigo-100 text-sm">{selectedLesson.subject}</p>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 bg-indigo-700 hover:bg-indigo-800 px-4 py-2 rounded-lg transition-colors"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </header>
        
        <div className="max-w-4xl mx-auto p-4 mt-6 space-y-6">
          {/* Audio Player */}
          {selectedLesson.audio_url && (
            <div className="bg-white rounded-xl shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <Volume2 className="w-6 h-6 text-indigo-600" />
                Audio Explanation
              </h3>
              <audio
                ref={(ref) => setAudioRef(ref)}
                src={selectedLesson.audio_url}
                className="w-full"
                controls
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
                onEnded={() => setIsPlaying(false)}
              />
            </div>
          )}
          
          {/* Notes Section */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <BookOpen className="w-6 h-6 text-indigo-600" />
              Lesson Notes
            </h3>
            <div 
              className="prose prose-indigo max-w-none text-gray-700 leading-relaxed"
              dangerouslySetInnerHTML={{ __html: selectedLesson.notes_html }}
              style={{ fontSize: '18px', lineHeight: '1.8' }}
            />
          </div>
        </div>
      </div>
    );
  }

  return null;
};

export default App;