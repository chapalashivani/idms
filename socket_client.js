const io = require('socket.io-client');
// const socket = io('https://ticketing-dev.excelsior-fht.com/api/socket/v1/events',{
//   auth:{
//     authorization: "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjE2NTYyNWRmLTljNjktNDcxOS1iMDc3LWM3MWQ2YTM2NmEwNiIsImVtYWlsIjoiQWRtaW5AZmh0LmNvbSIsInJvbGUiOnsiaWQiOiIwYzM1M2JmZi1jMDJlLTQxMWUtYjljZi00YzlkM2RkZTQ4NTUiLCJuYW1lIjoiQWRtaW4ifSwidHlwZSI6MCwiaWF0IjoxNjk3MDg5NzU4LCJleHAiOjE2OTcxNzYxNTh9.O2QxW55Q9uZK3hgokK4WZN2NQjJVpqqknobvvw7hqrc"
//   }
// });

const path = 'http://localhost:3001/api/v1/socket'
const socket = io(path, {
  path: "/api/v1/socket",
  auth: {
    authorization: "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJuYW1lIjoicmljaGFyZHNvbi5zIiwiZW1haWwiOiJyaWNoYXJkc29uLnNAYWdpcmF0ZWNoLmNvbSIsImlkIjoiODNlMjU0Y2MtMDNmMi00Yzg4LTk2ZDEtMDc0MWEwNzUwYjRkIiwiaWF0IjoxNzQ0MTk3NDUyLCJleHAiOjE3NDQyODM4NTJ9.RsjCGdSqe5VlhuYcVeRSKb8huCAY-yQYyMfGScCgljI"
  },
  transports: ["websocket", "polling"],
});
try{
  socket.on('connect', () => {
    console.log('Connected to server');
  });
  
//   socket.on('chatMessage', (message) => {
//     console.log('Received message:', message);
//   });

//   socket.on('notification-count', (message) => {
//     console.log('Received message:', message);
//   });
  
  // Send a message to the server
//   socket.emit('chatMessage', { sender: 'Client', message: 'Hello, server!' });
} catch(e){
  console.log(e?.message)
}