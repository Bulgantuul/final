import { useContext } from "react"
import { UserContext } from "../contexts/UserContext"
import Login from "../layout/Login"
import Team3Layout from "./Team3Layout"

const Index = () => {
    const { user } = useContext(UserContext)
    
    return user ? <Team3Layout /> : <Login />
}
export default Index
