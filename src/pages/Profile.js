import React from 'react';
import PostCard from '../components/PostCard';

const user = {
  username: 'john_doe',
  avatar: 'https://randomuser.me/api/portraits/men/1.jpg',
  bio: 'Photographer & traveler. Love to capture moments.',
  posts: [
    {
      image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=500&q=80',
      caption: 'Enjoying the sunshine! ☀️',
      comments: [
        { username: 'jane', text: 'Looks awesome!' },
        { username: 'alex', text: 'Great shot!' }
      ]
    },
    {
      image: 'https://images.unsplash.com/photo-1465101046530-73398c7f28ca?auto=format&fit=crop&w=500&q=80',
      caption: 'Mountain adventures!',
      comments: [
        { username: 'jane', text: 'Wow, beautiful!' }
      ]
    }
  ]
};

const Profile = () => {
  return (
    <div style={{ maxWidth: 600, margin: '32px auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: 24 }}>
        <img src={user.avatar} alt="avatar" style={{ width: 80, height: 80, borderRadius: '50%', marginRight: 24, border: '2px solid #dbdbdb' }} />
        <div>
          <h2 style={{ margin: 0 }}>{user.username}</h2>
          <p style={{ margin: '8px 0 0 0', color: '#555' }}>{user.bio}</p>
        </div>
      </div>
      <h3 style={{ marginBottom: 16 }}>Posts</h3>
      {user.posts.map((post, idx) => (
        <PostCard key={idx} post={{ ...post, username: user.username, userAvatar: user.avatar }} />
      ))}
    </div>
  );
};

export default Profile;