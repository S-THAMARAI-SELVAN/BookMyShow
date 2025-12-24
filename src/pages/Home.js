import React from 'react';
import PostCard from '../components/PostCard';

const mockPosts = [
  {
    username: 'john_doe',
    userAvatar: 'https://randomuser.me/api/portraits/men/1.jpg',
    image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=500&q=80',
    caption: 'Enjoying the sunshine! ☀️',
    comments: [
      { username: 'jane', text: 'Looks awesome!' },
      { username: 'alex', text: 'Great shot!' }
    ]
  },
  {
    username: 'jane_smith',
    userAvatar: 'https://randomuser.me/api/portraits/women/2.jpg',
    image: 'https://images.unsplash.com/photo-1519125323398-675f0ddb6308?auto=format&fit=crop&w=500&q=80',
    caption: 'Best coffee in town ☕️',
    comments: [
      { username: 'john_doe', text: 'Where is this place?' }
    ]
  }
];

const Home = () => {
  return (
    <div style={{ marginTop: 24 }}>
      {mockPosts.map((post, idx) => (
        <PostCard key={idx} post={post} />
      ))}
    </div>
  );
};

export default Home;