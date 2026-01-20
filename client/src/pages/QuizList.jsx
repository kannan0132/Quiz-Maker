import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';

function QuizList() {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchQuizzes();
  }, []);

  const fetchQuizzes = async () => {
    try {
      const response = await api.get('/quizzes');
      setQuizzes(response.data);
      setLoading(false);
    } catch (err) {
      setError('Failed to load quizzes');
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        <p className="mt-4 text-gray-600">Loading quizzes...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
        {error}
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      <h1 className="text-4xl font-bold text-gray-800 mb-8 text-center">Available Quizzes</h1>
      
      {quizzes.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg shadow">
          <p className="text-gray-600 text-lg">No quizzes available yet.</p>
          <Link to="/quizzes/create" className="text-indigo-600 hover:underline mt-4 inline-block">
            Be the first to create one!
          </Link>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {quizzes.map((quiz) => (
            <div key={quiz.id} className="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition">
              <h2 className="text-xl font-semibold text-gray-800 mb-2">{quiz.title}</h2>
              {quiz.description && (
                <p className="text-gray-600 mb-4 line-clamp-2">{quiz.description}</p>
              )}
              <div className="text-sm text-gray-500 mb-4">
                Created by {quiz.created_by_name}
              </div>
              <Link
                to={`/quizzes/${quiz.id}`}
                className="block w-full text-center bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 transition font-semibold"
              >
                Take Quiz
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default QuizList;

