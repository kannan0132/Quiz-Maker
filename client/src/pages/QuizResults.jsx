import { useLocation, useNavigate, Link } from 'react-router-dom';

function QuizResults() {
  const location = useLocation();
  const navigate = useNavigate();
  const { results, quiz } = location.state || {};

  if (!results || !quiz) {
    return (
      <div className="max-w-3xl mx-auto bg-white p-8 rounded-lg shadow-lg text-center">
        <p className="text-gray-600 mb-4">No results found.</p>
        <Link to="/quizzes" className="text-indigo-600 hover:underline">
          Browse Quizzes
        </Link>
      </div>
    );
  }

  const { score, totalQuestions, percentage, results: answerResults } = results;

  return (
    <div className="max-w-3xl mx-auto bg-white p-8 rounded-lg shadow-lg">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-gray-800 mb-4">Quiz Results</h1>
        <h2 className="text-2xl text-gray-600 mb-6">{quiz.title}</h2>
        
        <div className="inline-block bg-indigo-100 rounded-full p-8 mb-4">
          <div className="text-6xl font-bold text-indigo-600">{percentage}%</div>
          <div className="text-gray-600 mt-2">
            {score} out of {totalQuestions} correct
          </div>
        </div>

        <div className={`text-xl font-semibold ${
          percentage >= 80 ? 'text-green-600' :
          percentage >= 60 ? 'text-yellow-600' :
          'text-red-600'
        }`}>
          {percentage >= 80 ? 'Excellent!' :
           percentage >= 60 ? 'Good job!' :
           'Keep practicing!'}
        </div>
      </div>

      <div className="mb-6">
        <h3 className="text-2xl font-semibold text-gray-800 mb-4">Review Your Answers</h3>
        <div className="space-y-4">
          {quiz.questions.map((question, index) => {
            const result = answerResults[index];
            const isCorrect = result.isCorrect;
            const options = {
              'A': question.option_a,
              'B': question.option_b,
              'C': question.option_c,
              'D': question.option_d
            };

            return (
              <div
                key={index}
                className={`border-2 rounded-lg p-4 ${
                  isCorrect ? 'border-green-500 bg-green-50' : 'border-red-500 bg-red-50'
                }`}
              >
                <div className="flex items-start mb-2">
                  <span className={`font-bold mr-2 ${
                    isCorrect ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {isCorrect ? '✓' : '✗'}
                  </span>
                  <div className="flex-1">
                    <p className="font-semibold text-gray-800 mb-2">
                      Question {index + 1}: {question.question_text}
                    </p>
                    <div className="space-y-1 text-sm">
                      <div className={result.userAnswer === result.correctAnswer ? 'font-semibold' : ''}>
                        Your answer: {result.userAnswer} - {options[result.userAnswer]}
                      </div>
                      {!isCorrect && (
                        <div className="text-green-700 font-semibold">
                          Correct answer: {result.correctAnswer} - {options[result.correctAnswer]}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex justify-center space-x-4">
        <Link
          to="/quizzes"
          className="bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 transition font-semibold"
        >
          Browse More Quizzes
        </Link>
        <button
          onClick={() => navigate(`/quizzes/${quiz.id}`)}
          className="bg-gray-600 text-white px-6 py-3 rounded-lg hover:bg-gray-700 transition font-semibold"
        >
          Retake Quiz
        </button>
      </div>
    </div>
  );
}

export default QuizResults;

