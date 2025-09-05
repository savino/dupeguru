import * as React from 'react';
import {
  Box,
  Button,
  IconButton,
  List,
  ListItem,
  ListItemText,
  TextField,
  Typography,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';

function Directories() {
  const [directories, setDirectories] = React.useState([]);
  const [newDir, setNewDir] = React.useState('');

  const fetchDirectories = async () => {
    const response = await fetch('/api/directories');
    const data = await response.json();
    setDirectories(data.directories);
  };

  React.useEffect(() => {
    fetchDirectories();
  }, []);

  const handleAddDirectory = async () => {
    await fetch('/api/directories', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ path: newDir }),
    });
    setNewDir('');
    fetchDirectories();
  };

  const handleRemoveDirectory = async (dir) => {
    await fetch('/api/directories', {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ path: dir }),
    });
    fetchDirectories();
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Directories
      </Typography>
      <Box sx={{ display: 'flex', mb: 2 }}>
        <TextField
          label="New Directory"
          variant="outlined"
          value={newDir}
          onChange={(e) => setNewDir(e.target.value)}
          sx={{ flexGrow: 1, mr: 1 }}
        />
        <Button variant="contained" onClick={handleAddDirectory}>
          Add
        </Button>
      </Box>
      <List>
        {directories.map((dir) => (
          <ListItem
            key={dir}
            secondaryAction={
              <IconButton edge="end" aria-label="delete" onClick={() => handleRemoveDirectory(dir)}>
                <DeleteIcon />
              </IconButton>
            }
          >
            <ListItemText primary={dir} />
          </ListItem>
        ))}
      </List>
    </Box>
  );
}

export default Directories;
