function QuizCard({ question }) {
  return (
    <div className="card">
      <h3>{question.question}</h3>

      {question.options.map((opt, i) => (
        <button key={i}>{opt}</button>
      ))}
    </div>
  );
}

export default QuizCard;