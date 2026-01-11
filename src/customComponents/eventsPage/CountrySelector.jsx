/* eslint-disable react/prop-types */
import { useState } from 'react';
import { Autocomplete, TextField, Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle } from '@mui/material';

const CountrySelector = ({ eventCountries, selectedEventCountry, handleAutocompleteChange, handleCreateCountry }) => {
    const [open, setOpen] = useState(false);
    const [newCountry, setNewCountry] = useState('');

    const handleOpen = () => {
        setOpen(true);
    };

    const handleClose = () => {
        setOpen(false);
    };

    const handleSave = () => {
        handleCreateCountry(newCountry);
        setOpen(false);
        setNewCountry('');
    };

    return (
        <div>
            <Autocomplete
                options={eventCountries}
                value={selectedEventCountry}
                onChange={handleAutocompleteChange}
                renderInput={(params) => (
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                        <TextField {...params} label="Select Country*" margin="normal" fullWidth />
                        <Button variant="contained" color="primary" onClick={handleOpen} style={{ marginLeft: 8 }}>
                            Create Country
                        </Button>
                    </div>
                )}
                fullWidth
            />
            <Dialog open={open} onClose={handleClose}>
                <DialogTitle>Create a New Country</DialogTitle>
                <DialogContent>
                    <DialogContentText>
                        Please enter the name of the new country you want to create.
                    </DialogContentText>
                    <TextField
                        autoFocus
                        margin="dense"
                        label="Country Name"
                        type="text"
                        fullWidth
                        value={newCountry}
                        onChange={(e) => setNewCountry(e.target.value)}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleClose} color="primary">
                        Cancel
                    </Button>
                    <Button onClick={handleSave} color="primary">
                        Save
                    </Button>
                </DialogActions>
            </Dialog>
        </div>
    );
};

export default CountrySelector;
