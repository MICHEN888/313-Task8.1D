import "./head.css"
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Header() {
    const { currentUser, logout } = useAuth();

    return (
        <div id="header">
            <div className="LOGO">MI CHEN</div>
            <div className="input-div">
                <input placeholder="Sreach" />
                <div className="Post">Post</div>
            </div>
            <div className="Login user-info">
                {currentUser ? (
                    <>
                        <span>Welcome, {currentUser.name}</span>
                        <button onClick={logout}>Logout</button>
                    </>
                ) : (
                    <>
                        <Link to="/login">Login</Link>
                    </>
                )}
            </div>
        </div>
    )
}

export default Header;