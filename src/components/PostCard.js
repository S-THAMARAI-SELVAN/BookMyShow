import React from 'react';
import './PostCard.css';

const PostCard = ({ post }) => {
  return (
    <div className="post-card">
      <div className="post-card-header">
        <img src={post.userAvatar} alt="avatar" className="post-card-avatar" />
        <span className="post-card-username">{post.username}</span>
      </div>
      <img src={post.image} alt="post" className="post-card-image" />
      <div className="post-card-body">
        <div className="post-card-actions">
          <span role="img" aria-label="like">❤️</span>
          <span role="img" aria-label="comment">💬</span>
        </div>
        <div className="post-card-caption">
          <span className="post-card-username">{post.username}</span> {post.caption}
        </div>
        <div className="post-card-comments">
          {post.comments && post.comments.map((comment, idx) => (
            <div key={idx} className="post-card-comment">
              <span className="post-card-username">{comment.username}</span> {comment.text}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PostCard;
