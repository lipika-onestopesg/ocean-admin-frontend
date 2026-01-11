import "./Login.css";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import axios from "axios";
import { useState } from "react";
import { ReloadIcon } from "@radix-ui/react-icons"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import config from "@/config";





// eslint-disable-next-line react/prop-types
export const Login = ({ setUser }) => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setError(false);
      setIsLoading(true);
      const res = await axios.post(`${config.apiBaseUrl}/auth/login`, { username, password });
      setUser(res.data);
      setIsLoading(false);
    } catch (err) {
      console.log(err)
      err.response && console.log(err.response.data);
      setError(true);
      setIsLoading(false)
    }
  };

  return (
    <div className="container">
      <Card className="w-[350px]">
        <CardHeader>
          <CardTitle>Login</CardTitle>
          <CardDescription>Please enter your credentials</CardDescription>
        </CardHeader>
        <CardContent>
          <form>
            <div className="grid w-full items-center gap-4">
              <div className="flex flex-col space-y-1.5">
                <Label htmlFor="name">Username</Label>
                <Input onChange={(e) => setUsername(e.target.value)} id="name" placeholder="Please enter your name" />
              </div>
              <div className="flex flex-col space-y-1.5">
                <Label htmlFor="password">Password</Label>
                <Input onChange={(e) => setPassword(e.target.value)} id="password" type="password" placeholder="Please enter your password" />
              </div>
            </div>
          </form>
        </CardContent>
        <CardFooter className="flex">
          <Button disabled={isLoading} onClick={handleSubmit} >{isLoading ? <ReloadIcon className="mr-2 h-4 w-4 animate-spin" /> : "Login"}</Button>
        </CardFooter>
      </Card>

      {error &&
        <div className="alert">

          <Alert variant="destructive">
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>
              Please log in again.
            </AlertDescription>
          </Alert>
        </div>
      }
    </div>
  );
};
