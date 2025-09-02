import { useState, useEffect } from "react";
import "./home.css";
import NewPostPage from "./NewPostPage";
import { getForumPosts, deleteForumPost, postForumReply } from "../api/forum";

const FindQuestionPage = () => {
    const [questions, setQuestions] = useState([]);
    const [filteredQuestions, setFilteredQuestions] = useState([]);
    const [expandedQuestionId, setExpandedQuestionId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [replyContent, setReplyContent] = useState({});

    useEffect(() => {
        fetchQuestions();
    }, []);

    const fetchQuestions = async () => {
        try {
            setLoading(true);
            const response = await getForumPosts({ type: 'question' });
            if (response.code === 1000) {
                setQuestions(response.data.posts);
                setFilteredQuestions(response.data.posts);
            }
        } catch (error) {
            console.error("Error fetching questions:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteQuestion = async (id) => {
        try {
            const response = await deleteForumPost(id);
            if (response.code === 200) {
                const updatedQuestions = questions.filter(q => q.id !== id);
                setQuestions(updatedQuestions);
                setFilteredQuestions(updatedQuestions);
            } else {
                alert("Deletion failed: " + response.message);
            }
        } catch (error) {
            console.error("Error deleting question:", error);
            alert("Deletion failed");
        }
    };

    const handleReplyChange = (questionId, content) => {
        setReplyContent(prev => ({
            ...prev,
            [questionId]: content
        }));
    };

    const handlePostReply = async (questionId) => {
        try {
            const user = JSON.parse(localStorage.getItem("user"));
            if (!user || !user.name) {
                alert("Please log in first");
                return;
            }

            const content = replyContent[questionId] || '';
            if (!content.trim()) {
                alert("The reply content cannot be empty");
                return;
            }

            const response = await postForumReply(questionId, user.name, content);
            if (response.code === 200) {
                await fetchQuestions();
                handleReplyChange(questionId, '');
                alert("Reply successful");
            } else {
                alert("Failed reply " + response.message);
            }
        } catch (error) {
            console.error("Error posting reply:", error);
            alert("Reply failed");
        }
    };

    const toggleQuestionExpansion = (id) => {
        setExpandedQuestionId(prev => prev === id ? null : id);
    };

    if (loading) {
        return <div className="loading">Loading...</div>;
    }

    return (
        <div className="find-question-container">
            <div className="page-header">
                <h1>Search for problems</h1>
                <p>Browse community issues or search for specific topics</p>
            </div>

            <div className="questions-list">
                <h3>Find {filteredQuestions.length} problem</h3>

                {filteredQuestions.length === 0 ? (
                    <div className="no-questions">
                        <p>There is no issue of matching the filtering conditions. Please adjust the search criteria.</p>
                    </div>
                ) : (
                    filteredQuestions.map(question => (
                        <div
                            key={question.id}
                            className={`question-card ${expandedQuestionId === question.id ? 'expanded' : ''}`}
                        >
                            <div className="question-header">
                                <h4 onClick={() => toggleQuestionExpansion(question.id)}>
                                    {question.title}
                                </h4>
                                <button
                                    className="delete-btn"
                                    onClick={() => handleDeleteQuestion(question.id)}
                                    aria-label="Delete the issue"
                                >
                                    <i className="fas fa-trash"></i>
                                </button>
                            </div>

                            <div className="question-meta">
                                <span className="date">{question.date}</span>
                                <span className="author">Author: {question.author}</span>
                                <div className="tags">
                                    {question.tags.map((tag, index) => (
                                        <span key={index} className="tag">{tag}</span>
                                    ))}
                                </div>
                            </div>

                            <p className="question-description">{question.description}</p>

                            {expandedQuestionId === question.id && (
                                <div className="question-details">
                                    <div className="full-content">
                                        <h5>Complete question</h5>
                                        <p>{question.content || question.description}</p>
                                    </div>

                                    <div className="answers-section">
                                        <h5>{question.replies.length} answer:</h5>
                                        {question.replies.length > 0 ? (
                                            question.replies.map((answer, idx) => (
                                                <div key={idx} className="answer">
                                                    <div className="answer-meta">
                                                        <span className="answer-author">{answer.author}</span>
                                                        <span className="answer-date">
                                                            {new Date(answer.date).toLocaleDateString()}
                                                        </span>
                                                    </div>
                                                    <p>{answer.content}</p>
                                                </div>
                                            ))
                                        ) : (
                                            <p>There is no response yet. Be the first responder!</p>
                                        )}
                                    </div>

                                    <div className="answer-form">
                                        <h5>Your answer</h5>
                                        <textarea
                                            placeholder="Enter your answer here..."
                                            rows="4"
                                            value={replyContent[question.id] || ''}
                                            onChange={(e) => handleReplyChange(question.id, e.target.value)}
                                        ></textarea>
                                        <button
                                            className="submit-answer-btn"
                                            onClick={() => handlePostReply(question.id)}
                                        >
                                            Submit your answer
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    ))
                )}
            </div>
        </div >
    );
};

function Home() {
    const [currentPage, setCurrentPage] = useState('home');
    const [articles, setArticles] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (currentPage === 'home') {
            fetchArticles();
        }
    }, [currentPage]);

    const fetchArticles = async () => {
        try {
            setLoading(true);
            const response = await getForumPosts({ type: 'article' });
            if (response.code === 1000) {
                setArticles(response.data.posts);
            }
        } catch (error) {
            console.error("Error fetching articles:", error);
        } finally {
            setLoading(false);
        }
    };

    const renderContent = () => {
        switch (currentPage) {
            case 'find-questions':
                return <FindQuestionPage />;
            case 'new-post':
                return <NewPostPage />;
            default:
                return (
                    <>
                        <header className="hero-section">
                            <img
                                src={require("../imgags/index-DEAKIN.png")}
                                alt="Deakin Learning Platform"
                                className="hero-image"
                            />
                            <div className="hero-content">
                                <h1>Deakin Learning Platform</h1>
                                <p>Discover the best resources for Web development and programming</p>
                            </div>
                        </header>

                        <main className="content-section">
                            <div className="featured-section">
                                <div className="section-header">
                                    <h2>Selected Articles</h2>
                                </div>

                                <div className="cards-container">
                                    {loading ? (
                                        <div className="loading">Loading...</div>
                                    ) : articles.length > 0 ? (
                                        articles.map(article => (
                                            <FeaturedCard key={article.id} item={article} />
                                        ))
                                    ) : (
                                        <p>There are no articles for now.</p>
                                    )}
                                </div>
                            </div>
                        </main>
                    </>
                );
        }
    };

    return (
        <div className="home-container">
            <nav className="app-nav">
                <div className="nav-brand">
                    <img src={require("../imgags/index-DEAKIN.png")} alt="Deakin" />
                    <span>MI CHEN</span>
                </div>
                <div className="nav-links">
                    <button
                        className={currentPage === 'home' ? 'active' : ''}
                        onClick={() => setCurrentPage('home')}
                    >
                        Home
                    </button>
                    <button
                        className={currentPage === 'find-questions' ? 'active' : ''}
                        onClick={() => setCurrentPage('find-questions')}
                    >
                        Search for problems
                    </button>
                    <button
                        className={currentPage === 'new-post' ? 'active' : ''}
                        onClick={() => setCurrentPage('new-post')}
                    >
                        Create a new post
                    </button>
                </div>
            </nav>

            {renderContent()}
        </div>
    );
}

function FeaturedCard({ item }) {
    return (
        <div className="featured-card">
            <div className="card-image-container">
                {item.imageUrl ? (
                    <img
                        src={`http://localhost:3001${item.imageUrl}`}
                        alt={item.title}
                        className="card-image"
                    />
                ) : (
                    <img
                        src={require("../imgags/index-DEAKIN.png")}
                        alt={item.title}
                        className="card-image"
                    />
                )}
            </div>

            <div className="card-content">
                <h3 className="card-title">{item.title}</h3>
                <p className="card-description">{item.description}</p>

                <div className="card-footer">
                    <div className="tags">
                        {item.tags.map((tag, index) => (
                            <span key={index} className="tag">{tag}</span>
                        ))}
                    </div>
                    <div className="author">Author: {item.author}</div>
                </div>
            </div>
        </div>
    );
}

export default Home;