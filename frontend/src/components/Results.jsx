import * as React from 'react';
import {
  Box,
  Button,
  Checkbox,
  Collapse,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  Paper,
} from '@mui/material';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';

function Row(props) {
  const { row, marked, handleMark } = props;
  const [open, setOpen] = React.useState(false);
  const [details, setDetails] = React.useState([]);

  const fetchDetails = async () => {
    if (!open) {
      const response = await fetch(`/api/results/${row.group_id}`);
      const data = await response.json();
      setDetails(data.dupes);
    }
    setOpen(!open);
  };

  return (
    <React.Fragment>
      <TableRow sx={{ '& > *': { borderBottom: 'unset' } }}>
        <TableCell>
          <IconButton
            aria-label="expand row"
            size="small"
            onClick={fetchDetails}
          >
            {open ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
          </IconButton>
        </TableCell>
        <TableCell component="th" scope="row">
          {row.ref_file}
        </TableCell>
        <TableCell align="right">{row.dupe_count}</TableCell>
      </TableRow>
      <TableRow>
        <TableCell style={{ paddingBottom: 0, paddingTop: 0 }} colSpan={6}>
          <Collapse in={open} timeout="auto" unmountOnExit>
            <Box sx={{ margin: 1 }}>
              <Typography variant="h6" gutterBottom component="div">
                Duplicates
              </Typography>
              <Table size="small" aria-label="duplicates">
                <TableHead>
                  <TableRow>
                    <TableCell padding="checkbox">
                      <Checkbox
                        onChange={(event) => {
                          const paths = details.map((d) => d.path);
                          handleMark(paths, event.target.checked);
                        }}
                      />
                    </TableCell>
                    <TableCell>Filename</TableCell>
                    <TableCell>Path</TableCell>
                    <TableCell align="right">Size</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {details.map((dupe) => (
                    <TableRow key={dupe.path}>
                      <TableCell padding="checkbox">
                        <Checkbox
                          checked={marked.includes(dupe.path)}
                          onChange={(event) => handleMark([dupe.path], event.target.checked)}
                        />
                      </TableCell>
                      <TableCell component="th" scope="row">
                        {dupe.filename}
                      </TableCell>
                      <TableCell>{dupe.folder_path}</TableCell>
                      <TableCell align="right">{dupe.size_str}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Box>
          </Collapse>
        </TableCell>
      </TableRow>
    </React.Fragment>
  );
}

function Results() {
  const [results, setResults] = React.useState([]);
  const [marked, setMarked] = React.useState([]);

  const fetchResults = async () => {
    const response = await fetch('/api/results');
    const data = await response.json();
    setResults(data.results);
  };

  React.useEffect(() => {
    fetchResults();
  }, []);

  const handleMark = (paths, shouldMark) => {
    if (shouldMark) {
      setMarked([...marked, ...paths]);
    } else {
      setMarked(marked.filter((p) => !paths.includes(p)));
    }
  };

  const handleDeleteMarked = async () => {
    await fetch('/api/results/actions/mark', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dupes: marked, mark: true }),
    });
    await fetch('/api/results/actions/delete_marked', { method: 'POST' });
    setMarked([]);
    fetchResults();
  };

  return (
    <Box>
      <Button
        variant="contained"
        onClick={handleDeleteMarked}
        disabled={marked.length === 0}
        sx={{ mb: 2 }}
      >
        Delete Marked
      </Button>
      <TableContainer component={Paper}>
        <Table aria-label="collapsible table">
          <TableHead>
            <TableRow>
              <TableCell />
              <TableCell>Reference File</TableCell>
              <TableCell align="right">Duplicate Count</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {results.map((row) => (
              <Row
                key={row.group_id}
                row={row}
                marked={marked}
                handleMark={handleMark}
              />
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}

export default Results;
