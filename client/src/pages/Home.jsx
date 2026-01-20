import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

function Home() {
  const { user } = useAuth();

  return (
    <div className="max-w-4xl mx-auto text-center">
      <h1 className="text-5xl font-bold text-gray-800 mb-4">
        Welcome to Quiz Maker
      </h1>
      <p className="text-xl text-gray-600 mb-8">
        Create engaging quizzes and test your knowledge with our interactive platform
      </p>
      
      <div className="grid md:grid-cols-2 gap-6 mt-12">
        <div className="bg-white p-8 rounded-lg shadow-lg">
          <h2 className="text-2xl font-semibold text-indigo-600 mb-4">
            Create a Quiz
          </h2>
          <p className="text-gray-600 mb-6">
            Build your own quiz with multiple-choice questions. Share it with others and see how they perform!
          </p>
          {user ? (
            <Link
              to="/quizzes/create"
              className="inline-block bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 transition font-semibold"
            >
              Start Creating
            </Link>
          ) : (
            <Link
              to="/register"
              className="inline-block bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 transition font-semibold"
            >
              Sign Up to Create
            </Link>
          )}
        </div>

        <div className="bg-white p-8 rounded-lg shadow-lg">
          <h2 className="text-2xl font-semibold text-indigo-600 mb-4">
            Take a Quiz
          </h2>
          <p className="text-gray-600 mb-6">
            Browse through available quizzes and test your knowledge. Get immediate feedback on your answers!
          </p>
          <Link
            to="/quizzes"
            className="inline-block bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition font-semibold"
          >
            Browse Quizzes
          </Link>
        </div>
      </div>

      <div className="mt-12 bg-white p-8 rounded-lg shadow-lg">
        <h2 className="text-2xl font-semibold text-gray-800 mb-4">Features</h2>
        <div className="grid md:grid-cols-3 gap-6 text-left">
          <div>
            <h3 className="font-semibold text-indigo-600 mb-2">Easy Creation</h3>
            <p className="text-gray-600">Create quizzes with multiple-choice questions in minutes</p>
          </div>
          <div>
            <h3 className="font-semibold text-indigo-600 mb-2">Instant Feedback</h3>
            <p className="text-gray-600">Get immediate results and see correct answers after completion</p>
          </div>
          <div>
            <h3 className="font-semibold text-indigo-600 mb-2">Mobile Friendly</h3>
            <p className="text-gray-600">Works seamlessly on all devices - desktop, tablet, and mobile</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Home;

