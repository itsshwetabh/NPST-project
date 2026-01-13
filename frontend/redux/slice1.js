import {createSlice} from "@reduxjs/toolkit"

const reactSlicer = createSlice({
    name:"slice1",
    initialState:{
        balance:0,
        transactions:[]
    },
    reducers:{
        SetBalance:(state,action)=>{state.balance=action.payload},
        setTransactions:(state,action)=>{state.transactions=action.payload}
    }
})

export const {SetBalance,setTransactions} = reactSlicer.actions;
export default reactSlicer.reducer;