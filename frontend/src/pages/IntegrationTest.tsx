import React, { useState } from 'react';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Alert, AlertDescription } from '../components/ui/alert';
import { CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { vehicleService } from '../services';
import { API_ORIGIN } from '@/services/api';

interface TestResult {
  name: string;
  status: 'pending' | 'success' | 'error';
  message?: string;
  duration?: number;
}

const IntegrationTest: React.FC = () => {
  const [tests, setTests] = useState<TestResult[]>([]);
  const [isRunning, setIsRunning] = useState(false);

  const updateTestResult = (index: number, result: Partial<TestResult>) => {
    setTests(prev => prev.map((test, i) => 
      i === index ? { ...test, ...result } : test
    ));
  };

  const testApiHealth = async () => {
  const response = await fetch(`${API_ORIGIN}/api/health`);
    if (!response.ok) {
      throw new Error(`API health check failed: ${response.status}`);
    }
    const data = await response.json();
    if (data.status !== 'OK') {
      throw new Error('API health check returned unexpected status');
    }
  };

  const testVehicleService = async () => {
    const response = await vehicleService.getAll();
    if (!response.success) {
      throw new Error('Vehicle service test failed');
    }
  };

  const runTests = async () => {
    setIsRunning(true);
    const testConfigs = [
      { name: 'API Health Check', func: testApiHealth },
      { name: 'Vehicle Service Test', func: testVehicleService }
    ];

    const newTests: TestResult[] = testConfigs.map(config => ({
      name: config.name,
      status: 'pending'
    }));

    setTests(newTests);

    for (let i = 0; i < testConfigs.length; i++) {
      const startTime = Date.now();
      try {
        await testConfigs[i].func();
        const duration = Date.now() - startTime;
        updateTestResult(i, {
          status: 'success',
          message: 'Test passed successfully',
          duration
        });
      } catch (error) {
        const duration = Date.now() - startTime;
        updateTestResult(i, {
          status: 'error',
          message: error instanceof Error ? error.message : 'Unknown error',
          duration
        });
      }
    }

    setIsRunning(false);
  };

  const getStatusIcon = (status: TestResult['status']) => {
    switch (status) {
      case 'success':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'error':
        return <AlertCircle className="h-5 w-5 text-red-500" />;
      case 'pending':
        return <Loader2 className="h-5 w-5 text-blue-500 animate-spin" />;
      default:
        return null;
    }
  };

  const getStatusColor = (status: TestResult['status']) => {
    switch (status) {
      case 'success':
        return 'bg-green-100 text-green-800';
      case 'error':
        return 'bg-red-100 text-red-800';
      case 'pending':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="container mx-auto p-6">
      <Card>
        <CardHeader>
          <CardTitle>Vehicle Rental System - API Integration Test</CardTitle>
          <CardDescription>
            Test the backend API connectivity and core services
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <Button 
              onClick={runTests} 
              disabled={isRunning}
              className="w-full"
            >
              {isRunning ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Running Tests...
                </>
              ) : (
                'Run Integration Tests'
              )}
            </Button>

            {tests.length > 0 && (
              <Alert>
                <AlertDescription>
                  Running {tests.length} integration tests...
                </AlertDescription>
              </Alert>
            )}

            <div className="space-y-3">
              {tests.map((test, index) => (
                <Card key={index} className="border">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        {getStatusIcon(test.status)}
                        <span className="font-medium">{test.name}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        {test.duration && (
                          <span className="text-sm text-gray-500">
                            {test.duration}ms
                          </span>
                        )}
                        <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(test.status)}`}>
                          {test.status.toUpperCase()}
                        </span>
                      </div>
                    </div>
                    {test.message && (
                      <p className="mt-2 text-sm text-gray-600">{test.message}</p>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>

            {tests.length > 0 && !isRunning && (
              <Alert>
                <AlertDescription>
                  Tests completed. 
                  {tests.filter(t => t.status === 'success').length} passed, 
                  {tests.filter(t => t.status === 'error').length} failed.
                </AlertDescription>
              </Alert>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default IntegrationTest;